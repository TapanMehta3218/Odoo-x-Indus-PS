const pool = require('../../db');

async function getAllStock() {
  const query = `
    SELECT
      cs.product_id,
      cs.location_id,
      cs.on_hand,
      cs.free_to_use,
      p.name,
      p.sku,
      p.reorder_level,
      l.location_name,
      l.warehouse_id,
      w.warehouse_name
    FROM current_stock cs
    JOIN products p ON p.product_id = cs.product_id
    LEFT JOIN locations l ON l.location_id = cs.location_id
    LEFT JOIN warehouses w ON w.warehouse_id = l.warehouse_id
    ORDER BY p.name, l.location_name
  `;

  const { rows } = await pool.query(query);

  return rows.map((row) => ({
    product_id: row.product_id,
    location_id: row.location_id,
    on_hand: Number(row.on_hand),
    free_to_use: Number(row.free_to_use),
    product_name: row.name,
    sku: row.sku,
    reorder_level: Number(row.reorder_level || 0),
    location_name: row.location_name,
    warehouse_id: row.warehouse_id,
    warehouse_name: row.warehouse_name,
  }));
}

async function getStockByProduct(productId) {
  const query = `
    SELECT
      cs.product_id,
      cs.location_id,
      cs.on_hand,
      cs.free_to_use,
      l.location_name,
      l.warehouse_id,
      w.warehouse_name
    FROM current_stock cs
    LEFT JOIN locations l ON l.location_id = cs.location_id
    LEFT JOIN warehouses w ON w.warehouse_id = l.warehouse_id
    WHERE cs.product_id = $1
    ORDER BY w.warehouse_name, l.location_name
  `;

  const { rows } = await pool.query(query, [Number(productId)]);

  return rows.map((row) => ({
    product_id: row.product_id,
    location_id: row.location_id,
    on_hand: Number(row.on_hand),
    free_to_use: Number(row.free_to_use),
    location_name: row.location_name,
    warehouse_id: row.warehouse_id,
    warehouse_name: row.warehouse_name,
  }));
}

async function getStockByLocation(locationId) {
  const query = `
    SELECT
      cs.product_id,
      cs.location_id,
      cs.on_hand,
      cs.free_to_use,
      p.name,
      p.sku,
      p.reorder_level
    FROM current_stock cs
    JOIN products p ON p.product_id = cs.product_id
    WHERE cs.location_id = $1
    ORDER BY p.name
  `;

  const { rows } = await pool.query(query, [Number(locationId)]);

  return rows.map((row) => ({
    product_id: row.product_id,
    location_id: row.location_id,
    on_hand: Number(row.on_hand),
    free_to_use: Number(row.free_to_use),
    product_name: row.name,
    sku: row.sku,
    reorder_level: Number(row.reorder_level || 0),
  }));
}

module.exports = {
  getAllStock,
  getStockByProduct,
  getStockByLocation,
};
