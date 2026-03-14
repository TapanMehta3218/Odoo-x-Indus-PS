const {
  getAllStock,
  getStockByProduct,
  getStockByLocation,
} = require('../services/stock.service');

async function getAll(_req, res) {
  try {
    const rows = await getAllStock();
    return res.status(200).json({ success: true, data: rows });
  } catch (_error) {
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
}

async function getByProduct(req, res) {
  try {
    const rows = await getStockByProduct(req.params.id);
    return res.status(200).json({ success: true, data: rows });
  } catch (_error) {
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
}

async function getByLocation(req, res) {
  try {
    const rows = await getStockByLocation(req.params.id);
    return res.status(200).json({ success: true, data: rows });
  } catch (_error) {
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
}

module.exports = {
  getAll,
  getByProduct,
  getByLocation,
};
