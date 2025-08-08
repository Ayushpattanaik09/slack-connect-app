const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
require('dotenv').config();

console.log('🚀 Starting Slack Connect Backend...');

const app = express();
const PORT = process.env.PORT || 3000;

// Database setup
const dbPath = path.join(__dirname, 'data/slack_connect.db');
console.log('📁 Database path:', dbPath);

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Error opening database:', err.message);
    process.exit(1);
  } else {
    console.log('✅ Connected to SQLite database');
    initializeDatabase();
  }
});

function initializeDatabase() {
  console.log('🔧 Initializing database tables...');
  
  db.serialize(() => {
    // Create slack_tokens table
    db.run(`
      CREATE TABLE IF NOT EXISTS slack_tokens (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        workspace_id TEXT UNIQUE NOT NULL,
        team_name TEXT NOT NULL,
        access_token TEXT NOT NULL,
        refresh_token TEXT,
        token_type TEXT DEFAULT 'Bearer',
        scope TEXT NOT NULL,
        expires_at INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) console.error('❌ Error creating slack_tokens table:', err);
      else console.log('✅ slack_tokens table ready');
    });

    // Create scheduled_messages table
    db.run(`
      CREATE TABLE IF NOT EXISTS scheduled_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        workspace_id TEXT NOT NULL,
        channel_id TEXT NOT NULL,
        channel_name TEXT NOT NULL,
        message_text TEXT NOT NULL,
        scheduled_time DATETIME NOT NULL,
        status TEXT DEFAULT 'pending',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        sent_at DATETIME,
        error_message TEXT,
        FOREIGN KEY (workspace_id) REFERENCES slack_tokens (workspace_id)
      )
    `, (err) => {
      if (err) console.error('❌ Error creating scheduled_messages table:', err);
      else console.log('✅ scheduled_messages table ready');
    });

    // Create indexes
    db.run(`CREATE INDEX IF NOT EXISTS idx_workspace_id ON slack_tokens(workspace_id)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_scheduled_time ON scheduled_messages(scheduled_time)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_status ON scheduled_messages(status)`, (err) => {
      if (!err) console.log('✅ Database initialization complete');
    });
  });
}

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3001',
  credentials: true
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    database: 'connected'
  });
});

// Slack OAuth routes
app.get('/api/slack/auth', (req, res) => {
  const SLACK_CLIENT_ID = process.env.SLACK_CLIENT_ID;
  if (!SLACK_CLIENT_ID) {
    return res.status(500).json({ error: 'Slack client ID not configured' });
  }
  
  const SLACK_SCOPES = 'chat:write,channels:read,groups:read,im:read,mpim:read';
  const SLACK_REDIRECT_URI = process.env.SLACK_REDIRECT_URI || 'http://localhost:3000/api/slack/oauth/callback';
  
  const authUrl = `https://slack.com/oauth/v2/authorize?client_id=${SLACK_CLIENT_ID}&scope=${SLACK_SCOPES}&redirect_uri=${encodeURIComponent(SLACK_REDIRECT_URI)}`;
  res.redirect(authUrl);
});

app.get('/api/slack/oauth/callback', (req, res) => {
  const { code, error } = req.query;
  
  if (error) {
    console.error('OAuth error:', error);
    return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3001'}?error=oauth_failed`);
  }
  
  if (!code) {
    return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3001'}?error=no_code`);
  }
  
  // For now, redirect with demo message
  res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3001'}?demo=true&message=OAuth flow initiated`);
});

app.get('/api/slack/workspaces', (req, res) => {
  // Query database for workspaces
  db.all('SELECT workspace_id, team_name, created_at FROM slack_tokens ORDER BY updated_at DESC', [], (err, rows) => {
    if (err) {
      console.error('Error fetching workspaces:', err);
      return res.status(500).json({ error: 'Failed to fetch workspaces' });
    }
    
    const workspaces = rows.map(row => ({
      workspace_id: row.workspace_id,
      team_name: row.team_name,
      connected_at: row.created_at
    }));
    
    res.json({ workspaces });
  });
});

// Basic message endpoints (placeholder)
app.post('/api/slack/send-message', (req, res) => {
  res.json({ success: false, error: 'Please configure Slack credentials first' });
});

app.post('/api/slack/schedule-message', (req, res) => {
  res.json({ success: false, error: 'Please configure Slack credentials first' });
});

app.get('/api/slack/scheduled-messages/:workspaceId', (req, res) => {
  const { workspaceId } = req.params;
  
  db.all(
    'SELECT * FROM scheduled_messages WHERE workspace_id = ? ORDER BY scheduled_time ASC',
    [workspaceId],
    (err, rows) => {
      if (err) {
        console.error('Error fetching scheduled messages:', err);
        return res.status(500).json({ error: 'Failed to fetch scheduled messages' });
      }
      res.json({ messages: rows || [] });
    }
  );
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down gracefully...');
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
    } else {
      console.log('✅ Database connection closed');
    }
    process.exit(0);
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🔗 Slack OAuth: http://localhost:${PORT}/api/slack/auth`);
  console.log(`🌐 Frontend should be at: http://localhost:3001`);
  console.log('');
  console.log('📝 To complete setup:');
  console.log('   1. Configure Slack app credentials in .env file');
  console.log('   2. Set SLACK_CLIENT_ID and SLACK_CLIENT_SECRET');
  console.log('   3. Restart the server');
});
