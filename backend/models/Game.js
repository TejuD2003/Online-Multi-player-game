const mongoose = require('mongoose');

const gameSchema = new mongoose.Schema(
  {
    gameType: { type: String, enum: ['tictactoe', 'connectfour', 'pong', 'snake'], required: true },
    players: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    winner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    pointsAwarded: { type: Number, default: 0 },
    duration: { type: Number, default: 0 }, // in seconds for Big Data analysis
    metadata: { type: Object, default: {} } // For storing game-specific events (e.g., snake length)
  },
  { timestamps: true }
);

module.exports = mongoose.model('Game', gameSchema);
