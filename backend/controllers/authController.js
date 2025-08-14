const jwt = require('jsonwebtoken');
const User = require('../models/User');
const MemoryUser = require('../models/MemoryUser');

// Initialize memory user if using in-memory database
const memoryUser = process.env.DB_TYPE === 'memory' ? new MemoryUser() : null;

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET || 'fallback-secret',
    { expiresIn: '7d' }
  );
};

// Register User
const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (process.env.DB_TYPE === 'memory') {
      // Use in-memory database
      const user = await memoryUser.create({ username, email, password });
      const token = generateToken(user._id);

      res.status(201).json({
        message: 'User registered successfully',
        token,
        user: {
          id: user._id,
          username: user.username,
          email: user.email
        }
      });
    } else {
      // Use MongoDB
      const existingUser = await User.findOne({
        $or: [{ email }, { username }]
      });

      if (existingUser) {
        return res.status(400).json({
          message: 'User already exists with this email or username'
        });
      }

      const user = new User({
        username,
        email,
        password
      });

      await user.save();
      const token = generateToken(user._id);

      res.status(201).json({
        message: 'User registered successfully',
        token,
        user: {
          id: user._id,
          username: user.username,
          email: user.email
        }
      });
    }
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      message: 'Server error during registration'
    });
  }
};

// Login User
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (process.env.DB_TYPE === 'memory') {
      // Use in-memory database
      const user = await memoryUser.findByEmail(email);
      if (!user) {
        return res.status(401).json({
          message: 'Invalid credentials'
        });
      }

      const isPasswordValid = await memoryUser.comparePassword(user, password);
      if (!isPasswordValid) {
        return res.status(401).json({
          message: 'Invalid credentials'
        });
      }

      const token = generateToken(user._id);

      res.json({
        message: 'Login successful',
        token,
        user: {
          id: user._id,
          username: user.username,
          email: user.email
        }
      });
    } else {
      // Use MongoDB
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(401).json({
          message: 'Invalid credentials'
        });
      }

      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        return res.status(401).json({
          message: 'Invalid credentials'
        });
      }

      const token = generateToken(user._id);

      res.json({
        message: 'Login successful',
        token,
        user: {
          id: user._id,
          username: user.username,
          email: user.email
        }
      });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      message: 'Server error during login'
    });
  }
};

// Get current user profile
const getProfile = async (req, res) => {
  try {
    res.json({
      user: {
        id: req.user._id,
        username: req.user.username,
        email: req.user.email
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      message: 'Server error while fetching profile'
    });
  }
};

module.exports = {
  register,
  login,
  getProfile
}; 