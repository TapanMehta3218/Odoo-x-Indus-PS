# CoreInventory Backend Structure

Last updated: 2026-03-14 (post Docker + integration pass)

## Purpose

This file is the architecture map for the backend so implementation and refactors stay consistent over time.

## Runtime flow

1. `src/index.js` boots Express, HTTP server, realtime listener, and WS gateway.
2. Route files in `src/routes` map endpoint groups to controllers.
3. Controllers in `src/controllers` handle request validation/response orchestration.
4. Services in `src/services` contain data and business logic.
5. `src/db/index.js` exposes the PostgreSQL pool and transactional client helper.
6. `src/cache` and `src/config/redis.js` handle Redis cache keys and TTL-backed cache operations.
7. `src/queues` handles BullMQ queues and workers (currently audit events).
8. `src/realtime` relays PostgreSQL NOTIFY events to websocket clients.

## Folder map

- `src/index.js`: process entrypoint and HTTP bootstrap.
- `src/routes`: endpoint declarations by domain.
- `src/controllers`: transport layer logic.
- `src/services`: domain and persistence logic.
- `src/db`: PostgreSQL config, migration scripts, SQL migrations.
- `src/cache`: redis key strategy and cache helpers.
- `src/config`: infrastructure clients (currently Redis).
- `src/queues`: queue producers/workers (BullMQ).
- `src/middleware`: auth and access middleware.
- `src/realtime`: PostgreSQL LISTEN + websocket bridge.

## Current domain modules

- Auth
- Product categories
- UOM
- Products
- Warehouses
- Locations
- Suppliers
- Customers
- Receipts
- Deliveries
- Transfers
- Adjustments
- Ledger
- Dashboard

## Integration contracts

- API spec source: `docs/api_spec.md`.
- Current frontend expects base path: `/api`.
- JWT auth required for protected routes.
- Redis used for cache and OTP flows.
- PostgreSQL used for all persistent domain state.

## Resolved in this pass

- Added auth endpoints from spec: `/auth/register`, `/auth/me`.
- Added stock namespace from spec: `/stock`, `/stock/product/:id`, `/stock/location/:id`.
- Added product SKU search route: `/products/search?sku=`.
- Added `/warehouses/:id/locations` route expected by API spec.
- Mounted full API under `/api` while preserving unprefixed legacy compatibility.
- Removed duplicate unused files: `middleware/authGuard.js`, `realtime/pgListener.js`.
- Added queue-backed audit middleware for mutating requests.
- Added integrated health endpoint: `/api/health` (API + PostgreSQL + Redis + BullMQ checks).

## Scale and maintainability notes

- Keep controllers thin; enforce business rules in services.
- Preserve SQL ownership in service layer only.
- Add shared response helpers for consistent envelopes.
- Keep domain route groups isolated and versionable under `/api`.
