const Game = require('../models/Game');
const User = require('../models/User');

exports.recordResult = async (req, res) => {
  try {
    const { gameType, players, winnerId, duration, metadata } = req.body;
    let points = 10;
    if (gameType === 'pong') points = 20;
    if (gameType === 'connectfour') points = 15;
    if (gameType === 'snake') points = 5;

    const game = await Game.create({
      gameType,
      players,
      winner: winnerId || null,
      pointsAwarded: winnerId ? points : 0,
      duration: duration || 0,
      metadata: metadata || {}
    });

    if (winnerId) {
      await User.findByIdAndUpdate(winnerId, {
        $inc: { 'stats.totalWins': 1, 'stats.totalPoints': points }
      });
      const losers = players.filter(p => p !== winnerId);
      await User.updateMany({ _id: { $in: losers } }, { $inc: { 'stats.totalLosses': 1 } });
    }

    res.status(201).json({ message: 'Result recorded', game });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};