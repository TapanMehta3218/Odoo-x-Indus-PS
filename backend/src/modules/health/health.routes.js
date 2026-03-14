const express = require('express');
const { getHealth } = require('./');

const router = express.Router();

router.get('/', getHealth);

module.exports = router;
