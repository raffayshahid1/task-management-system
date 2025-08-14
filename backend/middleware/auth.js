const jwt = require('jsonwebtoken');
const User = require('../models/User');
const MemoryUser = require('../models/MemoryUser');

// Initialize memory user if using in-memory database
const memoryUser = process.env.DB_TYPE === 'memory' ? new MemoryUser() : null;

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
    
    if (process.env.DB_TYPE === 'memory') {
      // Use in-memory database
      const user = await memoryUser.findById(decoded.userId);
      
      if (!user) {
        return res.status(401).json({ message: 'Invalid token. User not found.' });
      }

      req.user = user;
      next();
    } else {
      // Use MongoDB
      const user = await User.findById(decoded.userId).select('-password');
      
      if (!user) {
        return res.status(401).json({ message: 'Invalid token. User not found.' });
      }

      req.user = user;
      next();
    }
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid token.' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired.' });
    }
    res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = auth; 