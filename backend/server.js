const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const gameRoutes = require('./routes/gameRoutes');
const leaderboardRoutes = require('./routes/leaderboardRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL, methods: ['GET', 'POST'] }
});

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

connectDB();



app.get('/', (req, res) => res.send('PlayTogether Backend Running 🚀'));
app.use('/api/auth', authRoutes);
app.use('/api/game', gameRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/analytics', analyticsRoutes);

// Advanced Socket.IO lobby for Multiplayer Games
const rooms = {};
io.on('connection', (socket) => {
  console.log(`🔌 New Connection: ${socket.id}`);

  socket.on('joinRoom', ({ roomId, username }) => {
    if (rooms[roomId] && rooms[roomId].players.length >= 2) {
      socket.emit('error', 'Room is full');
      return;
    }

    socket.join(roomId);
    rooms[roomId] = rooms[roomId] || { players: [] };
    
    // Assign role: first player is X, second is O
    const playerRole = rooms[roomId].players.length === 0 ? 'X' : 'O';
    rooms[roomId].players.push({ id: socket.id, username: username || 'Anonymous', role: playerRole });
    
    socket.emit('playerRole', playerRole);
    io.to(roomId).emit('roomUpdate', rooms[roomId]);
    
    if (rooms[roomId].players.length === 2) {
      io.to(roomId).emit('gameReady', { players: rooms[roomId].players });
    }
    console.log(`👤 ${username || socket.id} joined room: ${roomId} as ${playerRole}`);
  });

  socket.on('move', ({ roomId, board, turn }) => {
    socket.to(roomId).emit('opponentMove', { board, turn });
  });

  socket.on('chatMessage', ({ roomId, message, username }) => {
    io.to(roomId).emit('chatMessage', { message, username, id: socket.id });
  });

  socket.on('disconnect', () => {
    Object.keys(rooms).forEach((roomId) => {
      const initialCount = rooms[roomId].players.length;
      rooms[roomId].players = rooms[roomId].players.filter(p => p.id !== socket.id);
      
      if (rooms[roomId].players.length < initialCount) {
        io.to(roomId).emit('roomUpdate', rooms[roomId]);
        io.to(roomId).emit('opponentLeft');
        if (rooms[roomId].players.length === 0) {
          delete rooms[roomId];
        }
      }
    });
    console.log(`❌ Disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));