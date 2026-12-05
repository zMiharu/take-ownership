# Unit Implementation Plan - take-ownership-shop

This plan is the single source of truth for Implementation. Greenfield, one unit of work.

## Unit Context
- **Delivers**: the required part of the Take Ownership web shop (store + admin), per `agentworks-docs/define/requirements/requirements.md`
- **Dependencies**: none (greenfield); relies on `seed/seed-products.json`, `seed/images/`, docs (read-only)
- **Interfaces**: backend JSON API consumed by the React frontend; Playwright drives the running app
- **Database entities**: `products`, `orders`, `order_lines` (SQLite via SQLAlchemy Core)
- **Boundaries**: business rules (shipping, stock) live only in `backend/app/rules/` with pytest next to them

## Steps

- [x] Step 1: Root scaffolding - `package.json` (npm workspace, scripts: dev/seed/test/install postinstall), `pyproject.toml`, `.gitignore` additions, `uv sync` to produce `uv.lock`
- [x] Step 2: Backend database - `backend/app/db.py` (engine, SQLite file, table definitions, create_all) and `backend/app/seed.py` (load seed JSON when DB empty; reusable by `npm run seed`)
- [x] Step 3: Business rules - `backend/app/rules/shipping.py` (30.000 / free from 500.000), `backend/app/rules/stock.py` (can-buy check, order-lowers-stock) + pytest tests for both in `backend/tests/`
- [x] Step 4: Backend API - `backend/app/main.py` (FastAPI): GET products (filter/search served client-side or server-side), GET product, POST orders (validate customer fields, stock, compute totals server-side, generate order code, lower stock), GET orders, POST/PATCH products (admin), static mount for `seed/images`, auto-seed on fresh DB
- [x] Step 5: Frontend scaffolding - Vite React TS in `frontend/` (package.json, vite config, tsconfig, index.html, main.tsx, App with routing, global styles per BRAND.md incl. Google Fonts)
- [x] Step 6: Frontend API + money - `frontend/src/api.ts`, money formatting helper `190.000 ₫`
- [x] Step 7: Shared components - header with cart count, grade badge (per-grade colors), battery bar, money
- [x] Step 8: Store pages - Home (grid, search, category + grade filters, sold out), Product, Cart (quantities, remove, subtotal/shipping/total from backend), Checkout (required fields, errors), Confirmation (order code + total)
- [x] Step 9: Admin pages - AdminProducts (table, add/edit form incl. grade, battery, image choice), AdminOrders (newest first, code, customer, total, status)
- [x] Step 10: Frontend unit tests (Vitest) - money formatting, shipping display, cart logic
- [x] Step 11: E2E - `e2e/` Playwright test placing an order end-to-end (Chrome channel), config that starts backend + frontend itself
- [x] Step 12: `SUBMISSION.md` - what was built, how to run, features
- [ ] Step 13: Build and Verify (separate stage, next): `npm install`, `npm run seed`, `npm run dev` smoke, `npm test` all green, no console errors

## Story Traceability
No user stories stage ran; requirements.md sections map 1:1 to steps 2-11.
