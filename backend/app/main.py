"""Take Ownership web shop API (FastAPI)."""

import secrets
from datetime import datetime, timezone
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from sqlalchemy import select, update

from app.db import BACKEND_DIR, engine, init_db, order_lines, orders, products
from app.rules.shipping import shipping_fee
from app.rules.stock import can_buy, valid_battery
from seed import seed_if_empty

ROOT_DIR = BACKEND_DIR.parent
SEED_DIR = ROOT_DIR / "seed"

app = FastAPI(title="Take Ownership")

# Sample photos are served from seed/ (read-only).
app.mount("/seed", StaticFiles(directory=SEED_DIR), name="seed")


@app.on_event("startup")
def startup() -> None:
    init_db()
    seed_if_empty()


# ---------------------------------------------------------------------------
# Models


class OrderItem(BaseModel):
    product_id: str
    quantity: int


class OrderIn(BaseModel):
    name: str
    phone: str
    email: str
    address: str
    items: list[OrderItem]


class ProductIn(BaseModel):
    name: str
    category: str
    grade: str
    battery: int | None = None
    price: int
    stock: int
    description: str = ""
    image: str | None = None


# ---------------------------------------------------------------------------
# Helpers


def product_out(row) -> dict:
    return {
        "id": row.id,
        "name": row.name,
        "category": row.category,
        "grade": row.grade,
        "battery": row.battery,
        "price": row.price,
        "stock": row.stock,
        "description": row.description,
        "image": row.image,
        "sold_out": row.stock <= 0,
    }


def order_out(row, lines) -> dict:
    return {
        "id": row.id,
        "code": row.code,
        "name": row.customer_name,
        "phone": row.phone,
        "email": row.email,
        "address": row.address,
        "shipping_fee": row.shipping_fee,
        "total": row.total,
        "status": row.status,
        "created_at": row.created_at,
        "items": [
            {
                "product_id": line.product_id,
                "name": line.product_name,
                "quantity": line.quantity,
                "unit_price": line.unit_price,
            }
            for line in lines
        ],
    }


def get_product_row(conn, product_id: str):
    return conn.execute(
        select(products).where(products.c.id == product_id)
    ).mappings().first()


# ---------------------------------------------------------------------------
# Products (store)


@app.get("/api/products")
def list_products() -> list[dict]:
    with engine.connect() as conn:
        rows = conn.execute(select(products).order_by(products.c.id)).mappings()
        return [product_out(r) for r in rows]


@app.get("/api/products/{product_id}")
def get_product(product_id: str) -> dict:
    with engine.connect() as conn:
        row = get_product_row(conn, product_id)
        if row is None:
            raise HTTPException(404, "Product not found")
        return product_out(row)


# ---------------------------------------------------------------------------
# Orders (store checkout)


@app.post("/api/orders", status_code=201)
def create_order(order: OrderIn) -> dict:
    # All four customer fields are required.
    for field in ("name", "phone", "email", "address"):
        if not getattr(order, field).strip():
            raise HTTPException(422, f"Missing required field: {field}")

    if not order.items:
        raise HTTPException(422, "The cart is empty")

    with engine.begin() as conn:
        # Validate every line against the current stock first.
        lines = []
        for item in order.items:
            row = get_product_row(conn, item.product_id)
            if row is None:
                raise HTTPException(404, f"Unknown product: {item.product_id}")
            if not can_buy(row["stock"], item.quantity):
                raise HTTPException(
                    409,
                    f"Not enough stock for {row['name']}"
                    f" (available: {row['stock']})",
                )
            lines.append(
                {
                    "product_id": row["id"],
                    "product_name": row["name"],
                    "quantity": item.quantity,
                    "unit_price": row["price"],
                }
            )

        subtotal = sum(l["unit_price"] * l["quantity"] for l in lines)
        fee = shipping_fee(subtotal)
        total = subtotal + fee
        code = "TO-" + secrets.token_hex(3).upper()

        result = conn.execute(
            orders.insert().values(
                code=code,
                customer_name=order.name.strip(),
                phone=order.phone.strip(),
                email=order.email.strip(),
                address=order.address.strip(),
                shipping_fee=fee,
                total=total,
                status="New",
                created_at=datetime.now(timezone.utc).isoformat(
                    timespec="seconds"
                ),
            )
        )
        order_id = result.inserted_primary_key[0]

        for line in lines:
            conn.execute(
                order_lines.insert().values(order_id=order_id, **line)
            )

        # Placing an order lowers the stock.
        for item in order.items:
            conn.execute(
                update(products)
                .where(products.c.id == item.product_id)
                .values(stock=products.c.stock - item.quantity)
            )

        row = conn.execute(
            select(orders).where(orders.c.id == order_id)
        ).mappings().first()
        stored_lines = conn.execute(
            select(order_lines).where(order_lines.c.order_id == order_id)
        ).mappings().all()

    return order_out(row, stored_lines)


# ---------------------------------------------------------------------------
# Orders (admin)


@app.get("/api/orders")
def list_orders() -> list[dict]:
    with engine.connect() as conn:
        rows = conn.execute(
            select(orders).order_by(orders.c.id.desc())
        ).mappings().all()
        result = []
        for row in rows:
            lines = conn.execute(
                select(order_lines).where(order_lines.c.order_id == row.id)
            ).mappings().all()
            result.append(order_out(row, lines))
        return result


# ---------------------------------------------------------------------------
# Products (admin)


@app.post("/api/products", status_code=201)
def add_product(product: ProductIn) -> dict:
    if not valid_battery(product.category, product.battery):
        raise HTTPException(
            422, "Battery must be 0-100 for devices, empty for accessories"
        )
    product_id = "p" + secrets.token_hex(4)
    with engine.begin() as conn:
        conn.execute(
            products.insert().values(
                id=product_id,
                name=product.name,
                category=product.category,
                grade=product.grade,
                battery=product.battery,
                price=product.price,
                stock=product.stock,
                description=product.description,
                image=product.image,
            )
        )
        row = get_product_row(conn, product_id)
    return product_out(row)


@app.put("/api/products/{product_id}")
def edit_product(product_id: str, product: ProductIn) -> dict:
    with engine.connect() as conn:
        if get_product_row(conn, product_id) is None:
            raise HTTPException(404, "Product not found")
    if not valid_battery(product.category, product.battery):
        raise HTTPException(
            422, "Battery must be 0-100 for devices, empty for accessories"
        )
    with engine.begin() as conn:
        conn.execute(
            update(products)
            .where(products.c.id == product_id)
            .values(
                name=product.name,
                category=product.category,
                grade=product.grade,
                battery=product.battery,
                price=product.price,
                stock=product.stock,
                description=product.description,
                image=product.image,
            )
        )
        row = get_product_row(conn, product_id)
    return product_out(row)


@app.get("/api/images")
def list_images() -> list[str]:
    """The images already in seed/images, for the admin form."""
    images_dir = SEED_DIR / "images"
    return sorted(
        f"images/{p.name}"
        for p in images_dir.iterdir()
        if p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}
    )


@app.get("/api/categories-grades")
def categories_grades() -> dict:
    """Category and grade names from the seed file."""
    import json

    with open(SEED_DIR / "seed-products.json", encoding="utf-8") as f:
        data = json.load(f)
    return {"categories": data["categories"], "grades": data["grades"]}


@app.get("/api/orders/code/{code}")
def get_order_by_code(code: str) -> dict:
    """Look up one order by its code (confirmation page)."""
    with engine.connect() as conn:
        row = conn.execute(
            select(orders).where(orders.c.code == code)
        ).mappings().first()
        if row is None:
            raise HTTPException(404, "Order not found")
        lines = conn.execute(
            select(order_lines).where(order_lines.c.order_id == row.id)
        ).mappings().all()
        return order_out(row, lines)