const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');
const { validateRegistration, validateLogin, handleValidationErrors } = require('../middleware/validation');

// Register user
router.post('/register', validateRegistration, handleValidationErrors, authController.register);

// Login user
router.post('/login', validateLogin, handleValidationErrors, authController.login);

// Get user profile (protected route)
router.get('/profile', auth, authController.getProfile);

module.exports = router; 