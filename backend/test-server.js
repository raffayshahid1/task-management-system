const express = require('express');
const app = express();

// Test route
app.get('/test', (req, res) => {
  res.json({ message: 'Test route working' });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ message: 'Health check working' });
});

const PORT = 5051;
app.listen(PORT, () => {
  console.log(`Test server running on port ${PORT}`);
}); 