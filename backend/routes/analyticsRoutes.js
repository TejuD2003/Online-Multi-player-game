const express = require('express');
const router = express.Router();
const { getSparkAnalytics } = require('../controllers/analyticsController');

router.get('/spark', getSparkAnalytics);

module.exports = router;
