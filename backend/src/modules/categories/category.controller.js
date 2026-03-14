const {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../services/category.service");

function mapErrorToStatus(errorMessage) {
  if (errorMessage.includes("already exists")) {
    return 409;
  }
  if (errorMessage.includes("not found")) {
    return 404;
  }
  if (errorMessage.includes("in use")) {
    return 400;
  }
  return 500;
}

async function getAll(_req, res) {
  try {
    const rows = await getAllCategories();
    return res.status(200).json({ success: true, data: rows });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
}

async function create(req, res) {
  try {
    const row = await createCategory(req.body);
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
    const row = await updateCategory(Number(req.params.id), req.body);
    return res.status(200).json({ success: true, data: row });
  } catch (error) {
    const status = mapErrorToStatus(error.message || "");
    if (status === 500) {
      return res.status(500).json({ success: false, message: "Internal server error" });
    }
    return res.status(status).json({ success: false, message: error.message });
  }
}

async function remove(req, res) {
  try {
    await deleteCategory(Number(req.params.id));
    return res.status(200).json({ success: true, data: null });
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
  remove,
};
