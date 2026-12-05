"""Tests for the orders API: checkout validation, totals, stock."""

from fastapi.testclient import TestClient

from app.db import engine, init_db, order_lines, orders, products
from app.main import app
from seed import seed_if_empty

client = TestClient(app)

# The tests use their own database: create it and load the sample data.
init_db()
seed_if_empty()


def setup_function():
    from sqlalchemy import delete, update

    with engine.begin() as conn:
        conn.execute(delete(order_lines))
        conn.execute(delete(orders))
        conn.execute(
            update(products).where(products.c.id == "d01").values(stock=4)
        )


def test_fresh_database_is_seeded():
    # The app seeds a brand-new database by itself.
    seed_if_empty()
    assert len(client.get("/api/products").json()) == 10


def test_place_order_lowers_stock():
    before = next(
        p for p in client.get("/api/products").json() if p["id"] == "d01"
    )
    assert before["stock"] == 4
    resp = client.post(
        "/api/orders",
        json={
            "name": "Khách Hàng",
            "phone": "0901234567",
            "email": "khach@example.com",
            "address": "1 Lê Lợi, Hà Nội",
            "items": [{"product_id": "d01", "quantity": 2}],
        },
    )
    assert resp.status_code == 201
    body = resp.json()
    # 2 x 14.900.000 = 29.800.000 >= 500.000, shipping is free.
    assert body["shipping_fee"] == 0
    assert body["total"] == 29_800_000
    assert body["status"] == "New"

    after = next(
        p for p in client.get("/api/products").json() if p["id"] == "d01"
    )
    assert after["stock"] == 2


def test_order_with_flat_shipping():
    resp = client.post(
        "/api/orders",
        json={
            "name": "Khách Hàng",
            "phone": "0901234567",
            "email": "khach@example.com",
            "address": "1 Lê Lợi, Hà Nội",
            "items": [{"product_id": "d09", "quantity": 1}],
        },
    )
    # 190.000 < 500.000 so shipping is 30.000.
    assert resp.json()["shipping_fee"] == 30_000
    assert resp.json()["total"] == 220_000


def test_missing_customer_field_rejected():
    resp = client.post(
        "/api/orders",
        json={
            "name": "  ",
            "phone": "0901234567",
            "email": "khach@example.com",
            "address": "1 Lê Lợi",
            "items": [{"product_id": "d01", "quantity": 1}],
        },
    )
    assert resp.status_code == 422


def test_more_than_stock_rejected():
    resp = client.post(
        "/api/orders",
        json={
            "name": "Khách Hàng",
            "phone": "0901234567",
            "email": "khach@example.com",
            "address": "1 Lê Lợi",
            "items": [{"product_id": "d01", "quantity": 99}],
        },
    )
    assert resp.status_code == 409


def test_sold_out_product_rejected():
    # d03 has stock 0 in the sample data.
    resp = client.post(
        "/api/orders",
        json={
            "name": "Khách Hàng",
            "phone": "0901234567",
            "email": "khach@example.com",
            "address": "1 Lê Lợi",
            "items": [{"product_id": "d03", "quantity": 1}],
        },
    )
    assert resp.status_code == 409


def test_orders_listed_newest_first():
    for _ in range(2):
        client.post(
            "/api/orders",
            json={
                "name": "Khách Hàng",
                "phone": "0901234567",
                "email": "khach@example.com",
                "address": "1 Lê Lợi",
                "items": [{"product_id": "d09", "quantity": 1}],
            },
        )
    orders = client.get("/api/orders").json()
    assert orders[0]["id"] > orders[-1]["id"]


def test_admin_edit_product():
    resp = client.put(
        "/api/products/d02",
        json={
            "name": "Lenovo ThinkPad T14",
            "category": "laptop",
            "grade": "B",
            "battery": 80,
            "price": 8_500_000,
            "stock": 6,
            "description": "Cập nhật giá.",
            "image": "images/thinkpad-t14.jpg",
        },
    )
    assert resp.status_code == 200
    assert resp.json()["price"] == 8_500_000
    assert resp.json()["battery"] == 80
