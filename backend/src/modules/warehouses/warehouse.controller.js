const {
  getAllWarehouses,
  createWarehouse,
  updateWarehouse,
} = require("../services/warehouse.service");

function mapErrorToStatus(message) {
  if (message.includes("already exists")) {
    return 409;
  }
  if (message.includes("not found")) {
    return 404;
  }
  return 500;
}

async function getAll(_req, res) {
  try {
    const rows = await getAllWarehouses();
    return res.status(200).json({ success: true, data: rows });
  } catch (_error) {
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
}

async function create(req, res) {
  try {
    const row = await createWarehouse(req.body);
    return res.status(201).json({ success: true, data: row });
  } catch (error) {
    const status = mapErrorToStatus(error.message || "");
    if (status === 500) {
      return res.status(500).json({ success: false, message: "Internal server error" });
    }
    return res.status(status).json({ success: false, message: error.message });
  }
}

async function update(req, res) {
  try {
    const row = await updateWarehouse(Number(req.params.id), req.body);
    return res.status(200).json({ success: true, data: row });
  } catch (error) {
    const status = mapErrorToStatus(error.message || "");
    if (status === 500) {
      return res.status(500).json({ success: false, message: "Internal server error" });
    }
    return res.status(status).json({ success: false, message: error.message });
  }
}

module.exports = {
  getAll,
  create,
  update,
};
