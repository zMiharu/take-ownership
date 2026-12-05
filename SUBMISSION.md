# Submission - Take Ownership Web Shop

## What was built

A local web shop for Take Ownership with two areas:

- **Store** (customers): home page with the 10 sample devices (photo, price,
  grade badge, battery percentage), case-insensitive search by name, filters
  by category and grade, sold-out marking, product detail with grade meaning
  and battery bar, cart with quantities and removal, checkout with required
  name/phone/email/address, and a confirmation page with the order code and
  total.
- **Admin** (owner): products table with grade and battery plus add/edit
  (image optional or one of `seed/images/`), and an orders table, newest
  first, with order code, customer, total and status.

## How to run

```
npm install        # installs frontend deps and runs uv sync
npm run dev        # starts backend (8000) and frontend (5173) together
npm run seed       # resets the database to the sample data
npm test           # vitest + pytest + one Playwright e2e test
```

The e2e test starts the app itself and runs in installed Google Chrome.

## Rules implemented

- Money is integer VND, formatted only in the frontend as `190.000 ₫`.
- Shipping: free from a 500.000 ₫ subtotal, otherwise 30.000 ₫ (single
  place: `backend/app/rules/shipping.py`, tested with pytest).
- Stock: sold-out or over-stock purchases are refused; placing an order
  lowers stock (`backend/app/rules/stock.py`, tested with pytest).
- The backend is the source of truth: totals, shipping and stock checks are
  computed server-side when the order is placed.
- Data is stored in `shop.db` (SQLite via SQLAlchemy Core, no raw SQL) and
  survives refresh and restart; a fresh database seeds itself from
  `seed/seed-products.json`.

## Extras included

- The cart survives a browser refresh (localStorage).
- Order details (items, address) are viewable in admin by clicking a row.

## Tests

- `backend/tests/` - pytest: shipping rules, stock rules, order API
  (validation, totals, stock decrement, sold-out, over-stock, newest first).
- `frontend/tests/` - Vitest: money formatting, shipping display, search and
  filters, cart math.
- `e2e/place-order.spec.ts` - Playwright: the full purchase flow.
- Test databases are separate from the real data (`TAKE_OWNERSHIP_DB`).
## Team members
- Lê Văn Minh
- Lê Hoàng Bách
