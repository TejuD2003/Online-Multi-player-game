const express = require('express');
const router = express.Router();
const { globalLeaderboard } = require('../controllers/leaderboardController');

router.get('/global', globalLeaderboard);

module.exports = router;