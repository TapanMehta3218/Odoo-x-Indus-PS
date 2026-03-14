const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../services/product.service");

function mapErrorToStatus(message) {
  if (message === "SKU already exists") {
    return 409;
  }
  if (message.includes("not found")) {
    return 404;
  }
  if (message.includes("used in existing transactions")) {
    return 400;
  }
  return 500;
}

async function getAll(req, res) {
  try {
    const { category_id, search, is_active, page, limit } = req.query;
    const result = await getAllProducts({
      category_id,
      search,
      is_active,
      page,
      limit,
    });
    return res.status(200).json({ success: true, data: result.data, pagination: { page: result.page, limit: result.limit, total: result.total } });
  } catch (_error) {
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
}

async function searchBySku(req, res) {
  try {
    const { sku } = req.query;
    const result = await getAllProducts({ search: sku, page: 1, limit: 50 });
    return res.status(200).json({
      success: true,
      data: result.data,
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
      },
    });
  } catch (_error) {
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
}

async function getOne(req, res) {
  try {
    const product = await getProductById(Number(req.params.id));
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    return res.status(200).json({ success: true, data: product });
  } catch (_error) {
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
}

async function create(req, res) {
  try {
    const created = await createProduct(req.body);
    return res.status(201).json({ success: true, data: created });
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
    const updated = await updateProduct(Number(req.params.id), req.body);
    return res.status(200).json({ success: true, data: updated });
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
    await deleteProduct(Number(req.params.id));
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
  searchBySku,
  getOne,
  create,
  update,
  remove,
};
