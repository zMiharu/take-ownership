"""Load the sample data into the shop database.

A fresh (empty) database is seeded automatically by the app on startup.
Run `uv run python backend/seed.py --reset` (npm run seed) to wipe and
reload the sample data.
"""

import json
import sys
from datetime import datetime, timezone
from pathlib import Path

from sqlalchemy import delete, func, select

from app.db import engine, init_db, order_lines, orders, products

ROOT = Path(__file__).resolve().parent.parent
SEED_FILE = ROOT / "seed" / "seed-products.json"


def load_seed_data() -> dict:
    with open(SEED_FILE, encoding="utf-8") as f:
        return json.load(f)


def database_is_empty() -> bool:
    with engine.connect() as conn:
        count = conn.execute(select(func.count()).select_from(products)).scalar()
        return count == 0


def insert_seed_data() -> int:
    data = load_seed_data()
    rows = [
        {
            "id": p["id"],
            "name": p["name"],
            "category": p["category"],
            "grade": p["grade"],
            "battery": p["battery"],
            "price": p["price"],
            "stock": p["stock"],
            "description": p["description"],
            "image": p["image"],
        }
        for p in data["products"]
    ]
    with engine.begin() as conn:
        conn.execute(products.insert(), rows)
    return len(rows)


def seed_if_empty() -> bool:
    """Seed a brand-new database. Returns True when data was inserted."""
    init_db()
    if database_is_empty():
        insert_seed_data()
        return True
    return False


def reset() -> int:
    """Delete all orders and products, then reload the sample data."""
    init_db()
    with engine.begin() as conn:
        conn.execute(delete(order_lines))
        conn.execute(delete(orders))
        conn.execute(delete(products))
    return insert_seed_data()


if __name__ == "__main__":
    if "--reset" in sys.argv:
        n = reset()
        print(f"Database reset: loaded {n} products.")
    else:
        seeded = seed_if_empty()
        print("Seeded sample data." if seeded else "Database already has data.")
    print(f"Database: {datetime.now(timezone.utc).isoformat()}")
