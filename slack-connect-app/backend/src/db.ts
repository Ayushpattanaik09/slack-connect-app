import sqlite3 from 'sqlite3';
import path from 'path';

const dbPath = path.join(__dirname, '../data/slack_connect.db');

// Enable verbose mode for debugging
const sqlite = sqlite3.verbose();

export const db = new sqlite.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
    process.exit(1);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

// Database schema initialization
function initializeDatabase() {
  console.log('Initializing database tables...');

  // Table for storing Slack workspace tokens
  db.serialize(() => {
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
      if (err) console.error('Error creating slack_tokens table:', err);
      else console.log('✅ slack_tokens table ready');
    });

    // Table for storing scheduled messages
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
      if (err) console.error('Error creating scheduled_messages table:', err);
      else console.log('✅ scheduled_messages table ready');
    });

    // Create indexes for better performance
    db.run(`CREATE INDEX IF NOT EXISTS idx_workspace_id ON slack_tokens(workspace_id)`, (err) => {
      if (err) console.error('Error creating workspace_id index:', err);
    });

    db.run(`CREATE INDEX IF NOT EXISTS idx_scheduled_time ON scheduled_messages(scheduled_time)`, (err) => {
      if (err) console.error('Error creating scheduled_time index:', err);
    });

    db.run(`CREATE INDEX IF NOT EXISTS idx_status ON scheduled_messages(status)`, (err) => {
      if (err) console.error('Error creating status index:', err);
      else console.log('✅ Database initialization complete');
    });
  });
}

// Interface definitions for TypeScript
export interface SlackToken {
  id?: number;
  workspace_id: string;
  team_name: string;
  access_token: string;
  refresh_token?: string;
  token_type: string;
  scope: string;
  expires_at?: number;
  created_at?: string;
  updated_at?: string;
}

export interface ScheduledMessage {
  id?: number;
  workspace_id: string;
  channel_id: string;
  channel_name: string;
  message_text: string;
  scheduled_time: string;
  status: 'pending' | 'sent' | 'failed' | 'cancelled';
  created_at?: string;
  sent_at?: string;
  error_message?: string;
}

// Database helper functions
export class DatabaseService {
  // Token management
  static async saveToken(token: SlackToken): Promise<void> {
    return new Promise((resolve, reject) => {
      const query = `
        INSERT OR REPLACE INTO slack_tokens
        (workspace_id, team_name, access_token, refresh_token, token_type, scope, expires_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      `;

      db.run(query, [
        token.workspace_id,
        token.team_name,
        token.access_token,
        token.refresh_token,
        token.token_type,
        token.scope,
        token.expires_at
      ], function(err) {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  static async getToken(workspaceId: string): Promise<SlackToken | null> {
    return new Promise((resolve, reject) => {
      const query = 'SELECT * FROM slack_tokens WHERE workspace_id = ?';

      db.get(query, [workspaceId], (err, row: SlackToken) => {
        if (err) reject(err);
        else resolve(row || null);
      });
    });
  }

  static async getAllTokens(): Promise<SlackToken[]> {
    return new Promise((resolve, reject) => {
      const query = 'SELECT * FROM slack_tokens ORDER BY updated_at DESC';

      db.all(query, [], (err, rows: SlackToken[]) => {
        if (err) reject(err);
        else resolve(rows || []);
      });
    });
  }

  // Scheduled message management
  static async saveScheduledMessage(message: ScheduledMessage): Promise<number> {
    return new Promise((resolve, reject) => {
      const query = `
        INSERT INTO scheduled_messages
        (workspace_id, channel_id, channel_name, message_text, scheduled_time, status)
        VALUES (?, ?, ?, ?, ?, ?)
      `;

      db.run(query, [
        message.workspace_id,
        message.channel_id,
        message.channel_name,
        message.message_text,
        message.scheduled_time,
        message.status
      ], function(err) {
        if (err) reject(err);
        else resolve(this.lastID);
      });
    });
  }

  static async getScheduledMessages(workspaceId?: string): Promise<ScheduledMessage[]> {
    return new Promise((resolve, reject) => {
      let query = 'SELECT * FROM scheduled_messages';
      const params: any[] = [];

      if (workspaceId) {
        query += ' WHERE workspace_id = ?';
        params.push(workspaceId);
      }

      query += ' ORDER BY scheduled_time ASC';

      db.all(query, params, (err, rows: ScheduledMessage[]) => {
        if (err) reject(err);
        else resolve(rows || []);
      });
    });
  }

  static async getPendingMessages(): Promise<ScheduledMessage[]> {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT * FROM scheduled_messages
        WHERE status = 'pending' AND scheduled_time <= datetime('now')
        ORDER BY scheduled_time ASC
      `;

      db.all(query, [], (err, rows: ScheduledMessage[]) => {
        if (err) reject(err);
        else resolve(rows || []);
      });
    });
  }

  static async updateMessageStatus(
    id: number,
    status: ScheduledMessage['status'],
    errorMessage?: string
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const query = `
        UPDATE scheduled_messages
        SET status = ?, sent_at = CASE WHEN ? = 'sent' THEN CURRENT_TIMESTAMP ELSE sent_at END, error_message = ?
        WHERE id = ?
      `;

      db.run(query, [status, status, errorMessage, id], function(err) {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  static async cancelScheduledMessage(id: number, workspaceId: string): Promise<boolean> {
    return new Promise((resolve, reject) => {
      const query = `
        UPDATE scheduled_messages
        SET status = 'cancelled'
        WHERE id = ? AND workspace_id = ? AND status = 'pending'
      `;

      db.run(query, [id, workspaceId], function(err) {
        if (err) reject(err);
        else resolve(this.changes > 0);
      });
    });
  }
}

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
    } else {
      console.log('Database connection closed');
    }
    process.exit(0);
  });
});