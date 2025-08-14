require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/database');
const path = require('path');
const { uploadsDir } = require('./utils/uploads');

// Import routes
const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');
const notificationRoutes = require('./routes/notifications');
const userRoutes = require('./routes/users');
const analyticsRoutes = require('./routes/analytics');

const { createServer } = require('http');
const { Server } = require('socket.io');
const { initSocketIO } = require('./utils/socket');

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  },
});
initSocketIO(io);

// Connect to MongoDB
connectDB();

// Security middleware
app.use(helmet());

// CORS middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

console.log('1. Middleware loaded');

// Routes
app.use('/api/auth', authRoutes);
console.log('2. Auth routes mounted');
app.use('/api/tasks', taskRoutes);
console.log('3. Task routes mounted');
app.use('/api/notifications', notificationRoutes);
console.log('4. Notification routes mounted');
app.use('/api/users', userRoutes);
console.log('5. User routes mounted');
app.use('/api/analytics', analyticsRoutes);
console.log('6. Analytics routes mounted');

// Static files for uploads
app.use('/uploads', express.static(uploadsDir));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    message: 'Task Management API is running',
    timestamp: new Date().toISOString()
  });
});

// Simple test route
app.get('/api/test-simple', (req, res) => {
  res.json({ message: 'Simple test route working' });
});

console.log('7. Health check added');

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    message: 'Route not found',
    path: req.originalUrl
  });
});

console.log('8. 404 handler added');

// Global error handler
app.use((error, req, res, next) => {
  console.error('Global error:', error);
  
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Validation Error',
      errors: Object.values(error.errors).map(err => err.message)
    });
  }
  
  if (error.name === 'CastError') {
    return res.status(400).json({
      message: 'Invalid ID format'
    });
  }
  
  res.status(500).json({
    message: 'Internal server error'
  });
});

console.log('9. Error handler added');

const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log('Ready to handle requests...');
});

module.exports = app; 