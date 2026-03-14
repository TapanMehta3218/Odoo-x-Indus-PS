const {
  getAllCustomers,
  createCustomer,
  updateCustomer,
} = require("../services/customer.service");

async function getAll(_req, res) {
  try {
    const rows = await getAllCustomers();
    return res.status(200).json({ success: true, data: rows });
  } catch (_error) {
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
}

async function create(req, res) {
  try {
    const row = await createCustomer(req.body);
    return res.status(201).json({ success: true, data: row });
  } catch (_error) {
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
}

async function update(req, res) {
  try {
    const row = await updateCustomer(Number(req.params.id), req.body);
    return res.status(200).json({ success: true, data: row });
  } catch (error) {
    if ((error.message || "").includes("not found")) {
      return res.status(404).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
}

module.exports = {
  getAll,
  create,
  update,
};
