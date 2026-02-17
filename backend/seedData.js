const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Game = require('./models/Game');
const bcrypt = require('bcrypt');

dotenv.config({ path: './backend/.env' });

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data (optional, but good for a fresh start)
    await User.deleteMany({});
    await Game.deleteMany({});

    // Create Sample Users
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    const users = await User.insertMany([
      { username: 'Alex', email: 'alex@example.com', password: hashedPassword },
      { username: 'Jordan', email: 'jordan@example.com', password: hashedPassword },
      { username: 'Taylor', email: 'taylor@example.com', password: hashedPassword },
      { username: 'Sam', email: 'sam@example.com', password: hashedPassword },
    ]);

    console.log('Sample users created');

    const gameTypes = ['snake', 'pong', 'tictactoe', 'connectfour'];
    const gameRecords = [];

    // Generate 50 sample games
    for (let i = 0; i < 50; i++) {
      const type = gameTypes[Math.floor(Math.random() * gameTypes.length)];
      const player1 = users[Math.floor(Math.random() * users.length)];
      const player2 = users[Math.floor(Math.random() * users.length)];
      
      const players = [player1._id];
      if (player1._id !== player2._id) players.push(player2._id);

      const winner = Math.random() > 0.2 ? player1._id : null; // 80% chance of having a winner
      const points = Math.floor(Math.random() * 100) + 10;
      const duration = Math.floor(Math.random() * 300) + 30; // 30s to 330s

      gameRecords.push({
        gameType: type,
        players: players,
        winner: winner,
        pointsAwarded: points,
        duration: duration,
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 1000000000)) // Random past dates
      });
    }

    await Game.insertMany(gameRecords);
    console.log('50 Sample games seeded successfully');

    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seed();
