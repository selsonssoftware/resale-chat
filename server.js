// server.js - Node.js Socket.IO Server
// Put on your server at masonshop.in:5000

const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: { origin: '*' },
  transports: ['websocket', 'polling']
});

app.use(cors());
app.use(express.json());

// Store active users
const activeUsers = new Map(); // userId -> socketId

console.log('✅ Socket.IO Server starting...');

// ===== SOCKET.IO EVENTS =====

io.on('connection', (socket) => {
  console.log('👤 New connection:', socket.id);

  // 1. WHEN USER JOINS CHAT ROOM
  socket.on('joinChat', (data) => {
    const { userId, sellerId, productId, userName } = data;

    // Create unique room name
    const roomId = `product_${productId}`;

    // Join room
    socket.join(roomId);
    activeUsers.set(userId, socket.id);

    console.log(`✅ User ${userId} joined room: ${roomId}`);

    // Notify others
    io.to(roomId).emit('userJoined', {
      userId: userId,
      message: `${userName} joined chat`
    });
  });

  // 2. WHEN RECEIVE MESSAGE
  socket.on('sendMessage', (data) => {
    const { senderId, receiverId, productId, message, timestamp } = data;

    const roomId = `product_${productId}`;

    console.log(`📤 ${senderId} → ${receiverId}: ${message}`);

    // Broadcast to room
    io.to(roomId).emit('receiveMessage', {
      id: Date.now().toString(),
      senderId: senderId,
      text: message,
      timestamp: timestamp
    });
  });

  // 3. TYPING INDICATOR
  socket.on('typing', (data) => {
    const { userId, productId } = data;
    const roomId = `product_${productId}`;

    socket.to(roomId).emit('typing', {
      userId: userId,
      isTyping: true
    });
  });

  // 4. DISCONNECT
  socket.on('disconnect', () => {
    console.log('❌ User disconnected:', socket.id);

    for (let [userId, socketId] of activeUsers.entries()) {
      if (socketId === socket.id) {
        activeUsers.delete(userId);
        console.log(`User ${userId} marked offline`);
        break;
      }
    }
  });

  // Error handling
  socket.on('error', (error) => {
    console.error('Socket error:', error);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});