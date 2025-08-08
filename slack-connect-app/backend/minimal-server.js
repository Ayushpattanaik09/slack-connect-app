const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: 'http://localhost:3001',
  credentials: true
}));
app.use(express.json());

// Routes
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    message: 'Slack Connect Backend is running!'
  });
});

app.get('/api/slack/workspaces', (req, res) => {
  res.json({ workspaces: [] });
});

app.get('/api/slack/auth', (req, res) => {
  res.redirect('http://localhost:3001?error=demo_mode');
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Minimal Backend server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🌐 Frontend should be at: http://localhost:3001`);
});
