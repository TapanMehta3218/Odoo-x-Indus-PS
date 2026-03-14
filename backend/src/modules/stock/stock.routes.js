const express = require('express');
const { requireAuth } = require('../../middleware/auth.middleware');
const {
  getAll,
  getByProduct,
  getByLocation,
} = require('./');

const router = express.Router();

router.get('/', requireAuth, getAll);
router.get('/product/:id', requireAuth, getByProduct);
router.get('/location/:id', requireAuth, getByLocation);

module.exports = router;
