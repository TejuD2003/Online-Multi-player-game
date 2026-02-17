const User = require('../models/User');

exports.globalLeaderboard = async (req, res) => {
  try {
    const top = await User.find({}, 'username stats.totalPoints stats.totalWins stats.totalLosses')
      .sort({ 'stats.totalPoints': -1, 'stats.totalWins': -1 })
      .limit(20);
    res.json(top);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};