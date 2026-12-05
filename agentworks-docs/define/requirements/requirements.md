# Requirements - Take Ownership Web Shop

Source of truth: `docs/requirements.md`, `docs/TECH_STACK.md`, `docs/BRAND.md`, `seed/seed-products.json`.

## Intent Check
- **Request**: Build the required part of the Take Ownership web shop (store + admin), extras out of scope.
- **Request Type**: New Project (greenfield)
- **Scope**: Multiple components (FastAPI backend, React frontend, Playwright e2e) - one unit of work
- **Complexity**: Moderate - well specified, fixed stack
- **Detail Level**: Lean

## Functional Requirements

### Store
1. **Home page**: product grid with photo, name, price, grade badge, battery percentage (number, not just a bar). Case-insensitive search by name, filter by category and grade. Sold-out shows "Sold out".
2. **Product page**: photo, description, price, grade + meaning, battery bar, stock, quantity picker, add to cart.
3. **Cart**: header shows item count (all units). Edit quantities, remove lines, see subtotal, shipping, total.
4. **Checkout**: name, phone, email, address (all required; empty field = error, no order). No online payment. Confirmation page shows order code and total.

### Admin
5. **Products**: table with grade + battery; add and edit products. Photo optional (or one of `seed/images/`).
6. **Orders**: table newest first with order code, customer, total, status.

### Data
- Product: name, category (Laptop/Phone/Tablet/Accessory), grade, battery (int 0-100, required for devices, null for accessories), price (int VND), stock, description, photo.
- Order: code, customer details, lines (product, quantity, unit price), shipping fee, total, status (New/Shipping/Completed/Cancelled), created date. New orders start as New.

### Rules
- Grade: A (Like new), B (Light wear), C (Visible wear), Parts (For parts), each with its own badge color.
- Shipping: free from 500.000 VND subtotal, else 30.000 VND. Total = subtotal + shipping.
- Stock: cannot buy sold-out or more than stock. Placing an order lowers stock.
- Money: integer VND; format only in frontend as `190.000 ₫`.
- Backend is source of truth for prices and stock; frontend never computes order totals for saving.

## Non-Functional Requirements
- Stack fixed: React/TS/Vite frontend, FastAPI (Python 3.12, uv) backend, SQLite via SQLAlchemy Core (no raw SQL).
- `npm install`, `npm run dev`, `npm run seed`, `npm test` all work from repo root.
- Data persists across refresh and restart; `npm run seed` resets.
- Runs locally with no internet (Google Fonts allowed).
- No console errors in browser.
- Brand: fonts (Instrument Sans/Serif, JetBrains Mono), colors and surfaces per `docs/BRAND.md`.

## Testing Requirements
- Vitest frontend unit tests; pytest backend unit tests (must cover shipping and stock); one Playwright e2e (place an order) in `e2e/`, Chrome channel, self-starting app.

## Out of Scope
All "Extras, if there's time" items: sorting, cart persistence, phone/email validation, product delete, status change, order lookup, admin overview, custom extra.

## Success Criteria
1. `npm install` + `npm run dev` shows 10 sample devices with correct photo, price, grade, battery.
2. Search/category/grade filters give correct results.
3. End-to-end purchase: cart, quantity, order, code; stock decreases; order appears in admin.
4. Shipping/total rules enforced; sold-out and over-stock blocked.
5. Admin can add/edit products; store updates immediately.
6. Data survives restart; `npm run seed` restores sample data.
7. `npm test` passes (shipping + stock tests); no console errors.
8. Interface follows `docs/BRAND.md`.
