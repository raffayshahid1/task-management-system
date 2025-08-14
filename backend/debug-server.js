const express = require('express');
const app = express();

console.log('1. Express app created');

// Basic middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

console.log('2. Basic middleware added');

// Test basic route
app.get('/test', (req, res) => {
  res.json({ message: 'Basic route working' });
});

console.log('3. Basic route added');

// Try to load auth routes
try {
  console.log('4. Attempting to load auth routes...');
  const authRoutes = require('./routes/auth');
  console.log('5. Auth routes loaded successfully');
  app.use('/api/auth', authRoutes);
  console.log('6. Auth routes mounted successfully');
} catch (error) {
  console.error('❌ Error loading auth routes:', error.message);
  console.error('Stack:', error.stack);
}

// Try to load task routes
try {
  console.log('7. Attempting to load task routes...');
  const taskRoutes = require('./routes/tasks');
  console.log('8. Task routes loaded successfully');
  app.use('/api/tasks', taskRoutes);
  console.log('9. Task routes mounted successfully');
} catch (error) {
  console.error('❌ Error loading task routes:', error.message);
  console.error('Stack:', error.stack);
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    message: 'Debug server running',
    timestamp: new Date().toISOString()
  });
});

console.log('10. Health check added');

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    message: 'Route not found',
    path: req.originalUrl
  });
});

console.log('11. 404 handler added');

const PORT = 5050;
app.listen(PORT, () => {
  console.log(`✅ Debug server running on port ${PORT}`);
  console.log('Ready to test routes...');
}); 