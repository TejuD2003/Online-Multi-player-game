const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { recordResult } = require('../controllers/gameController');

router.post('/result', auth, recordResult);

module.exports = router;