const express = require('express');
const app = express();

app.use(express.json());

// Test route with simple handler
app.get('/test', (req, res) => {
  res.json({ message: 'Test route working' });
});

// Test route with async handler (like our real routes)
app.get('/test-async', async (req, res) => {
  try {
    res.json({ message: 'Async route working' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Test route that tries to load our controller
app.get('/test-controller', async (req, res) => {
  try {
    const authController = require('./controllers/authController');
    res.json({ message: 'Controller loaded successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Test route that tries to load our routes
app.get('/test-routes', async (req, res) => {
  try {
    const authRoutes = require('./routes/auth');
    res.json({ message: 'Routes loaded successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = 5050;
app.listen(PORT, () => {
  console.log(`Minimal test server running on port ${PORT}`);
}); 