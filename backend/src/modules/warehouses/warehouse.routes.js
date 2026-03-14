const express = require("express");
const { requireAuth } = require("../middleware/auth.middleware");
const {
  getAll,
  create,
  update,
} = require("../controllers/warehouse.controller");
const { getByWarehouse } = require("../controllers/location.controller");

const router = express.Router();

router.get("/", requireAuth, getAll);
router.post("/", requireAuth, create);
router.patch("/:id", requireAuth, update);
router.get("/:id/locations", requireAuth, getByWarehouse);

module.exports = router;
