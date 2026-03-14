# CoreInventory API Specification

Version: v1
Base URL: `/api`

This document defines the REST API contract between **frontend and backend** for the CoreInventory system.

All responses follow this format unless otherwise specified:

Success Response

```json
{
  "success": true,
  "data": {}
}
```

Error Response

```json
{
  "success": false,
  "message": "Error message"
}
```

Authentication uses **JWT tokens**.

Frontend must send:

```
Authorization: Bearer <token>
```

---

# Authentication

## Register User

POST `/auth/register`

Request

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "inventory_manager"
}
```

Response

```json
{
  "success": true,
  "data": {
    "user_id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

---

## Login

POST `/auth/login`

Request

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

Response

```json
{
  "success": true,
  "data": {
    "token": "jwt_token_here",
    "user": {
      "user_id": 1,
      "name": "John Doe",
      "role": "inventory_manager"
    }
  }
}
```

---

## Get Current User

GET `/auth/me`

Response

```json
{
  "success": true,
  "data": {
    "user_id": 1,
    "name": "John Doe",
    "role": "inventory_manager"
  }
}
```

---

# Products

## Get All Products

GET `/products`

Response

```json
{
  "success": true,
  "data": [
    {
      "product_id": 1,
      "name": "Steel Rod",
      "sku": "STL-001",
      "category": "Raw Materials",
      "unit_cost": 50,
      "reorder_level": 10
    }
  ]
}
```

---

## Get Product by ID

GET `/products/:id`

---

## Create Product

POST `/products`

Request

```json
{
  "name": "Steel Rod",
  "sku": "STL-001",
  "category_id": 2,
  "uom_id": 1,
  "unit_cost": 50,
  "reorder_level": 10
}
```

---

## Update Product

PATCH `/products/:id`

---

## Search Product by SKU

GET `/products/search?sku=STL`

---

## Upload Product Image

POST `/products/:id/image`

Form Data

```
image: file
```

Response

```json
{
  "success": true,
  "data": {
    "image_url": "https://cloudinary-url"
  }
}
```

---

# Warehouses

## Get All Warehouses

GET `/warehouses`

Response

```json
{
  "success": true,
  "data": [
    {
      "warehouse_id": 1,
      "warehouse_name": "Main Warehouse",
      "short_code": "WH1"
    }
  ]
}
```

---

## Create Warehouse

POST `/warehouses`

Request

```json
{
  "warehouse_name": "Main Warehouse",
  "short_code": "WH1"
}
```

---

# Locations

## Create Location

POST `/locations`

Request

```json
{
  "warehouse_id": 1,
  "location_name": "Rack A",
  "short_code": "RA"
}
```

---

## Get Locations by Warehouse

GET `/warehouses/:id/locations`

---

# Receipts (Incoming Stock)

## Get All Receipts

GET `/receipts`

---

## Create Receipt

POST `/receipts`

Request

```json
{
  "supplier_id": 2,
  "warehouse_id": 1,
  "scheduled_at": "2026-03-20"
}
```

---

## Add Receipt Items

POST `/receipts/:id/items`

Request

```json
{
  "product_id": 1,
  "location_id": 3,
  "quantity": 50,
  "unit_cost": 45
}
```

---

## Update Receipt Status

PATCH `/receipts/:id/status`

Request

```json
{
  "status": "done"
}
```

Status values

```
draft
waiting
ready
done
canceled
```

When status becomes **done**, backend writes to **stock_ledger**.

---

# Deliveries (Outgoing Stock)

## Get Deliveries

GET `/deliveries`

---

## Create Delivery

POST `/deliveries`

Request

```json
{
  "customer_id": 3,
  "warehouse_id": 1,
  "delivery_type": "standard"
}
```

---

## Add Delivery Items

POST `/deliveries/:id/items`

Request

```json
{
  "product_id": 1,
  "location_id": 3,
  "quantity": 10
}
```

---

## Update Delivery Status

PATCH `/deliveries/:id/status`

When status becomes **done**, stock decreases.

---

# Internal Transfers

## Create Transfer

POST `/transfers`

Request

```json
{
  "from_location_id": 3,
  "to_location_id": 4
}
```

---

## Add Transfer Items

POST `/transfers/:id/items`

Request

```json
{
  "product_id": 1,
  "quantity": 20
}
```

---

## Update Transfer Status

PATCH `/transfers/:id/status`

When validated:

• stock decreases from source
• stock increases at destination

---

# Stock Adjustments

## Create Adjustment

POST `/adjustments`

Request

```json
{
  "location_id": 3,
  "reason": "Inventory audit"
}
```

---

## Add Adjustment Item

POST `/adjustments/:id/items`

Request

```json
{
  "product_id": 1,
  "counted_quantity": 95,
  "system_quantity": 100
}
```

---

## Update Adjustment Status

PATCH `/adjustments/:id/status`

System writes difference to **stock_ledger**.

---

# Stock APIs

## Get Current Stock

GET `/stock`

Response

```json
{
  "success": true,
  "data": [
    {
      "product_id": 1,
      "location_id": 3,
      "on_hand": 120,
      "free_to_use": 100
    }
  ]
}
```

---

## Get Stock by Product

GET `/stock/product/:id`

---

## Get Stock by Location

GET `/stock/location/:id`

---

# Dashboard

## Get Dashboard KPIs

GET `/dashboard/kpis`

Response

```json
{
  "success": true,
  "data": {
    "total_products": 120,
    "low_stock_items": 6,
    "pending_receipts": 4,
    "pending_deliveries": 3
  }
}
```

---

# Status Workflow

All operations follow the same status lifecycle:

```
draft → waiting → ready → done → canceled
```

Stock changes only occur when status becomes **done**.

---

# Redis Cache Keys

Stock cache

```
stock:{product_id}:{location_id}
```

Dashboard cache

```
dashboard:kpis
```

---

# Reference Number Format

Operations use auto-generated references:

```
WH/REC/00001
WH/OUT/00001
WH/INT/00001
WH/ADJ/00001
```

---

# Pagination Standard

List APIs support pagination.

Example

```
GET /products?page=1&limit=20
```

Response

```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 120
  }
}
```

---

# Notes for Frontend Developers

Always handle:

• loading states
• API errors
• pagination

Statuses should be color-coded in UI.

Example

```
draft → gray
waiting → yellow
ready → blue
done → green
canceled → red
```
