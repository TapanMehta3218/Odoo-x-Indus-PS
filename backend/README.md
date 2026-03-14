# CoreInventory Backend

Node.js backend for inventory operations with PostgreSQL, Redis cache, BullMQ audit queue, and websocket stock events.

## Key capabilities

- JWT auth with register, login, and current user endpoint
- Inventory domains: products, warehouses, locations, receipts, deliveries, transfers, adjustments
- Stock APIs aligned with frontend contract (`/stock`, `/stock/product/:id`, `/stock/location/:id`)
- Dashboard KPIs and low-stock insights
- Redis-backed caching and OTP support
- BullMQ-backed audit events for mutating requests
- PostgreSQL NOTIFY to websocket gateway for stock movement events

## API base path

Primary API base path is `/api`.

Compatibility note: unprefixed routes are still mounted for transition safety.

## Quick start (Docker-first)

From repository root:

1. `docker compose up --build`
2. Backend: `http://localhost:3000/api/health`
3. Frontend: `http://localhost:5173`

PostgreSQL schema is auto-applied on first container boot from:

- `backend/src/db/migrations/001_initial_inventory_schema.sql`

## Local (non-docker) fallback

1. Copy `backend/.env.example` to `backend/.env` and adjust values.
2. Start PostgreSQL and Redis manually.
3. Install dependencies in backend: `npm install`
4. Start backend: `npm run dev`

## Health checks

- `GET /api/health`

Response includes API, PostgreSQL, Redis, and BullMQ status.

## Notes

- Mutating requests (`POST`, `PATCH`, `PUT`, `DELETE`) are queued as audit events.
- WebSocket gateway still streams stock_changed events.
