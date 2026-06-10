import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { connectDB } from './config/db.js';

// Route Imports
import authRoutes from './routes/auth.js';
import pgRoutes from './routes/pg.js';
import roommateRoutes from './routes/roommates.js';
import chatRoutes from './routes/chat.js';
import postRoutes from './routes/posts.js';
import itemRoutes from './routes/items.js';
import adminRoutes from './routes/admin.js';
import Message from './models/Message.js';

// Setup environment configuration
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Resolve dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve uploads statically
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// Database connection check middleware
app.use('/api', (req, res, next) => {
  if (req.path === '/health') return next();
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message: 'Database connection is not active. Please ensure MongoDB is running locally (e.g. `mongod`) or configure MONGO_URI in your server/.env file.',
    });
  }
  next();
});

// Bind routes
app.use('/api/auth', authRoutes);
app.use('/api/pgs', pgRoutes);
app.use('/api/roommates', roommateRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'StayMate Server is running healthy.' });
});

// Socket.io Real-Time Orchestration
const onlineUsers = new Map(); // userId -> socketId

io.on('connection', (socket) => {
  // Register user online
  socket.on('registerUser', (userId) => {
    if (userId) {
      onlineUsers.set(userId.toString(), socket.id);
      // Broadcast online status to all sockets
      io.emit('userStatusUpdate', { userId, status: 'online' });
    }
  });

  // Query online users
  socket.on('getOnlineUsers', () => {
    socket.emit('onlineUsersList', Array.from(onlineUsers.keys()));
  });

  // Relay chat message
  socket.on('sendMessage', async (data) => {
    const { senderId, receiverId, message } = data;
    if (!senderId || !receiverId || !message) return;

    const conversationId = [senderId.toString(), receiverId.toString()].sort().join('_');

    try {
      const savedMsg = await Message.create({
        conversationId,
        senderId,
        receiverId,
        message,
        read: false,
      });

      // Emit to receiver if online
      const receiverSocketId = onlineUsers.get(receiverId.toString());
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('receiveMessage', savedMsg);
        io.to(receiverSocketId).emit('messageNotification', {
          senderId,
          message: message.substring(0, 50),
          createdAt: savedMsg.createdAt,
        });
      }

      // Emit sent status confirmation to sender
      socket.emit('messageSent', savedMsg);
    } catch (err) {
      console.error('Socket message processing error:', err);
    }
  });

  // Handle typing statuses
  socket.on('typing', (data) => {
    const { senderId, receiverId } = data;
    const receiverSocketId = onlineUsers.get(receiverId.toString());
    if (receiverSocketId) {
      io.to(receiverSocketId).emit('userTyping', { senderId });
    }
  });

  socket.on('stopTyping', (data) => {
    const { senderId, receiverId } = data;
    const receiverSocketId = onlineUsers.get(receiverId.toString());
    if (receiverSocketId) {
      io.to(receiverSocketId).emit('userStopTyping', { senderId });
    }
  });

  // User offline disconnect
  socket.on('disconnect', () => {
    let disconnectedUserId = null;
    for (const [userId, socketId] of onlineUsers.entries()) {
      if (socketId === socket.id) {
        disconnectedUserId = userId;
        onlineUsers.delete(userId);
        break;
      }
    }
    if (disconnectedUserId) {
      io.emit('userStatusUpdate', { userId: disconnectedUserId, status: 'offline' });
    }
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`StayMate Server listening in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
