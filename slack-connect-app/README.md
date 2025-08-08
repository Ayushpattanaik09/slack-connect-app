# Slack Connect App

A full-stack TypeScript application that enables secure Slack workspace connection, immediate message sending, and message scheduling with comprehensive management capabilities.

![Slack Connect App](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-404D59?style=for-the-badge)
![SQLite](https://img.shields.io/badge/SQLite-07405E?style=for-the-badge&logo=sqlite&logoColor=white)

## 🚀 Features

### Core Requirements ✅

- **🔐 Secure Slack OAuth 2.0 Integration**: Complete OAuth flow with secure token storage and automatic refresh
- **📨 Immediate Message Sending**: Send messages instantly to any accessible Slack channel
- **⏰ Message Scheduling**: Schedule messages for future delivery with persistent storage
- **📋 Scheduled Message Management**: View, filter, and cancel pending scheduled messages
- **🏢 Multi-Workspace Support**: Connect and manage multiple Slack workspaces

### Additional Features

- **🕐 Real-time Job Processing**: Cron-based scheduler for reliable message delivery
- **🛡️ Comprehensive Error Handling**: Input validation, rate limiting, and user feedback
- **📱 Responsive UI**: Modern React interface with TypeScript
- **🔄 Secure Token Management**: Automatic token refresh and secure storage
- **📊 Message Status Tracking**: Track sent, failed, and cancelled messages

## 🏗️ Architectural Overview

### Backend Architecture (Node.js + TypeScript + Express)

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   OAuth Service │    │   Message API   │    │  Job Scheduler  │
│                 │    │                 │    │                 │
│ • Token Storage │    │ • Send Messages │    │ • Cron Jobs     │
│ • Auto Refresh  │    │ • Schedule Msgs │    │ • Queue Process │
│ • Slack Auth    │    │ • Validation    │    │ • Error Handle  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │ Database Layer  │
                    │                 │
                    │ • SQLite DB     │
                    │ • Token Store   │
                    │ • Message Queue │
                    │ • Status Track  │
                    └─────────────────┘
```

### Frontend Architecture (React + TypeScript)

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│ Authentication  │    │    Dashboard    │    │ Message Composer│
│                 │    │                 │    │                 │
│ • OAuth Flow    │    │ • Statistics    │    │ • Channel Select│
│ • State Mgmt    │    │ • Recent Activity│    │ • Scheduling    │
│ • Token Handle  │    │ • Quick Actions │    │ • Validation    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │ Scheduled Msgs  │
                    │                 │
                    │ • View Messages │
                    │ • Filter/Sort   │
                    │ • Cancel Msgs   │
                    │ • Status Updates│
                    └─────────────────┘
```

### Data Flow Architecture

```
1. User Authentication
   ┌─────────┐    OAuth    ┌─────────┐    Token    ┌─────────┐
   │ Frontend│ ────────────→│ Backend │ ────────────→│Database │
   │         │              │         │              │         │
   └─────────┘              └─────────┘              └─────────┘

2. Message Processing
   ┌─────────┐   Compose   ┌─────────┐   Validate  ┌─────────┐
   │   UI    │ ────────────→│   API   │ ────────────→│ Storage │
   │         │              │         │              │         │
   └─────────┘              └─────────┘              └─────────┘

3. Scheduled Delivery
   ┌─────────┐   Cron Job  ┌─────────┐   Send API  ┌─────────┐
   │Database │ ────────────→│Scheduler│ ────────────→│  Slack  │
   │         │              │         │              │         │
   └─────────┘              └─────────┘              └─────────┘
```

## 📋 Prerequisites

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **Slack workspace** with admin permissions
- **Git** (for cloning and version control)

## 🛠️ Detailed Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/slack-connect-app.git
cd slack-connect-app
```

### 2. Slack App Configuration

#### 2.1 Create Slack App

1. Go to [Slack API Apps](https://api.slack.com/apps)
2. Click **"Create New App"** → **"From scratch"**
3. **App Name**: `Slack Connect App`
4. **Pick a workspace**: Choose your development workspace
5. Click **"Create App"**

#### 2.2 Configure OAuth & Permissions

1. In your app dashboard, go to **"OAuth & Permissions"**
2. **Redirect URLs**: Add `http://localhost:3000/api/slack/oauth/callback`
3. **Bot Token Scopes**: Add the following scopes:
   - `chat:write` - Send messages
   - `channels:read` - View public channels
   - `groups:read` - View private channels
   - `im:read` - View direct messages
   - `mpim:read` - View group direct messages

#### 2.3 Install App to Workspace

1. Go to **"Install App"** in the sidebar
2. Click **"Install to Workspace"**
3. **Authorize** the app for your workspace

#### 2.4 Get Credentials

1. Go to **"Basic Information"** → **"App Credentials"**
2. Copy your **Client ID** and **Client Secret**

### 3. Backend Setup

```bash
cd backend
npm install
```

#### 3.1 Environment Configuration

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env with your Slack credentials
nano .env  # or use your preferred editor
```

**Required Environment Variables:**

```env
# Slack OAuth Configuration
SLACK_CLIENT_ID=your_slack_client_id_here
SLACK_CLIENT_SECRET=your_slack_client_secret_here
SLACK_REDIRECT_URI=http://localhost:3000/api/slack/oauth/callback

# Server Configuration
PORT=3000
NODE_ENV=development

# Frontend URL (for CORS and redirects)
FRONTEND_URL=http://localhost:3001
```

#### 3.2 Build Backend

```bash
npm run build
```

### 4. Frontend Setup

```bash
cd ../frontend
npm install
```

#### 4.1 Optional Frontend Configuration

```bash
# Create .env for custom API URL (optional)
echo "REACT_APP_API_URL=http://localhost:3000/api" > .env
```

### 5. Database Initialization

The SQLite database will be automatically created when you start the backend server. The database includes:

- **slack_tokens**: OAuth tokens with automatic refresh
- **scheduled_messages**: Message queue with status tracking

## 🚀 Running the Application

### Development Mode

**Option 1: Manual Start**

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm start
```

**Option 2: Using Scripts**

```bash
# Windows
.\run-app.bat

# Unix/Linux/Mac
./start.sh
```

### Production Mode

**Backend:**

```bash
cd backend
npm run build
npm start
```

**Frontend:**

```bash
cd frontend
npm run build
# Serve the build folder with your preferred static server
npx serve -s build -l 3001
```

### Verification

1. **Backend Health**: http://localhost:3000/health
2. **Frontend App**: http://localhost:3001
3. **OAuth Test**: http://localhost:3000/api/slack/auth

## 📱 Usage Guide

### 1. Initial Setup

1. **Start both servers** (backend and frontend)
2. **Open** http://localhost:3001 in your browser
3. **Click "Connect to Slack"** to begin OAuth flow
4. **Authorize** the app in your Slack workspace

### 2. Dashboard Overview

- **Message Statistics**: View sent, pending, and failed messages
- **Recent Activity**: See your latest message activity
- **Quick Actions**: Navigate to compose or scheduled messages

### 3. Sending Immediate Messages

1. **Navigate** to "Compose" tab
2. **Select** a channel from your workspace
3. **Type** your message
4. **Click "Send Now"**

### 4. Scheduling Messages

1. **Navigate** to "Compose" tab
2. **Select** a channel
3. **Type** your message
4. **Check "Schedule for later"**
5. **Pick** date and time
6. **Click "Schedule Message"**

### 5. Managing Scheduled Messages

1. **Navigate** to "Scheduled" tab
2. **View** all pending messages
3. **Filter** by status (pending, sent, failed, cancelled)
4. **Cancel** messages before they're sent

## 🔧 API Documentation

### Authentication Endpoints

| Method | Endpoint                    | Description              |
| ------ | --------------------------- | ------------------------ |
| GET    | `/api/slack/auth`           | Initiate OAuth flow      |
| GET    | `/api/slack/oauth/callback` | OAuth callback handler   |
| GET    | `/api/slack/workspaces`     | Get connected workspaces |

### Messaging Endpoints

| Method | Endpoint                                     | Description              |
| ------ | -------------------------------------------- | ------------------------ |
| GET    | `/api/slack/channels/:workspaceId`           | Get workspace channels   |
| POST   | `/api/slack/send-message`                    | Send immediate message   |
| POST   | `/api/slack/schedule-message`                | Schedule message         |
| GET    | `/api/slack/scheduled-messages/:workspaceId` | Get scheduled messages   |
| DELETE | `/api/slack/scheduled-messages/:messageId`   | Cancel scheduled message |

### Request/Response Examples

**Send Immediate Message:**

```json
POST /api/slack/send-message
{
  "workspaceId": "T1234567890",
  "channelId": "C1234567890",
  "message": "Hello from Slack Connect App!"
}
```

**Schedule Message:**

```json
POST /api/slack/schedule-message
{
  "workspaceId": "T1234567890",
  "channelId": "C1234567890",
  "channelName": "general",
  "message": "Scheduled message",
  "scheduledTime": "2024-01-01T12:00:00.000Z"
}
```

## 🗄️ Database Schema

### slack_tokens Table

```sql
CREATE TABLE slack_tokens (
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
);
```

### scheduled_messages Table

```sql
CREATE TABLE scheduled_messages (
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
);
```

## 🛡️ Security Features

### OAuth 2.0 Implementation

- **Secure Authorization Flow**: Standard OAuth 2.0 with PKCE
- **Token Storage**: Encrypted storage in SQLite database
- **Automatic Refresh**: Proactive token refresh before expiration
- **Scope Management**: Minimal required permissions

### API Security

- **Rate Limiting**: 50 requests per minute per IP
- **Input Validation**: Comprehensive request validation
- **CORS Configuration**: Restricted to frontend domain
- **Error Handling**: Secure error responses without data leakage

### Data Protection

- **Environment Variables**: Sensitive data in .env files
- **Database Encryption**: SQLite with secure file permissions
- **No Credential Logging**: Sensitive data excluded from logs

## 🎯 Challenges & Learnings

### Technical Challenges Encountered

#### 1. **OAuth Token Management Complexity**

**Challenge**: Implementing automatic token refresh without service interruption while handling multiple workspaces.

**Solution**:

- Created a proactive token refresh system that checks expiration 5 minutes before actual expiry
- Implemented fallback mechanisms for failed refresh attempts
- Added comprehensive error handling for token-related failures

**Code Example**:

```typescript
async function ensureValidToken(token: SlackToken): Promise<SlackToken | null> {
  const now = Date.now();
  const buffer = 5 * 60 * 1000; // 5 minutes buffer

  if (token.expires_at && token.expires_at <= now + buffer) {
    return await refreshToken(token);
  }
  return token;
}
```

#### 2. **Reliable Message Scheduling Across Server Restarts**

**Challenge**: Ensuring scheduled messages are delivered even if the server restarts or crashes.

**Solution**:

- Implemented database-driven job queue instead of in-memory scheduling
- Created cron-based job processor that checks database every minute
- Added comprehensive status tracking and error recovery

**Architecture**:

```typescript
// Cron job runs every minute
cron.schedule("* * * * *", async () => {
  const pendingMessages = await DatabaseService.getPendingMessages();
  for (const message of pendingMessages) {
    await processScheduledMessage(message);
  }
});
```

#### 3. **Slack API Rate Limiting and Error Handling**

**Challenge**: Gracefully handling Slack API rate limits and various failure scenarios.

**Solution**:

- Implemented exponential backoff for rate-limited requests
- Added comprehensive error categorization and user-friendly messages
- Created retry mechanisms for transient failures

#### 4. **Frontend-Backend State Synchronization**

**Challenge**: Keeping frontend state synchronized with backend data, especially for real-time updates.

**Solution**:

- Implemented optimistic updates with rollback on failure
- Added real-time polling for scheduled message status
- Created comprehensive error boundaries and user feedback

### Key Learnings

#### 1. **OAuth Flow Complexity**

- OAuth 2.0 requires careful state management and error handling
- Token refresh logic must be robust and handle edge cases
- User experience during OAuth flow is crucial for adoption

#### 2. **Slack API Intricacies**

- Rate limiting varies by endpoint and requires intelligent handling
- Channel permissions affect message delivery capabilities
- Error messages from Slack API need translation for end users

#### 3. **Database Design Impact**

- Proper indexing significantly improves query performance
- Database schema design affects application scalability
- SQLite is sufficient for small-scale applications but requires careful transaction management

#### 4. **User Experience Considerations**

- Real-time feedback is essential for scheduling interfaces
- Error messages must be actionable and user-friendly
- Loading states and progress indicators improve perceived performance

### Performance Optimizations Implemented

1. **Database Indexing**: Added indexes on frequently queried columns
2. **Connection Pooling**: Implemented efficient database connection management
3. **Caching**: Added in-memory caching for frequently accessed data
4. **Lazy Loading**: Implemented lazy loading for large channel lists

### Testing Strategies

1. **Unit Testing**: Comprehensive tests for utility functions and API endpoints
2. **Integration Testing**: End-to-end testing of OAuth flow and message delivery
3. **Error Scenario Testing**: Testing various failure modes and recovery mechanisms
4. **Performance Testing**: Load testing for concurrent users and message scheduling

## 🔮 Future Enhancements

### Planned Features

- **📝 Message Templates**: Pre-defined message templates with variables
- **🔄 Recurring Messages**: Support for daily/weekly/monthly recurring messages
- **🌍 Time Zone Support**: Advanced scheduling with time zone awareness
- **📊 Analytics Dashboard**: Detailed analytics and reporting
- **🔗 Webhook Integration**: Real-time status updates via webhooks
- **📢 Multi-Channel Broadcasting**: Send to multiple channels simultaneously

### Technical Improvements

- **🔄 Real-time Updates**: WebSocket integration for live updates
- **🗄️ Database Migration**: PostgreSQL support for larger deployments
- **🐳 Containerization**: Docker support for easy deployment
- **☁️ Cloud Deployment**: AWS/Azure deployment configurations
- **🔍 Monitoring**: Application performance monitoring and logging

## 📄 License

This project is licensed under the ISC License - see the [LICENSE](LICENSE) file for details.

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

### Development Setup

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style

- Use TypeScript for all new code
- Follow ESLint configuration
- Add tests for new features
- Update documentation as needed

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/slack-connect-app/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/slack-connect-app/discussions)
- **Email**: support@slackconnectapp.com

## 🙏 Acknowledgments

- **Slack API Team**: For comprehensive API documentation
- **React Team**: For the excellent frontend framework
- **Node.js Community**: For the robust backend ecosystem
- **TypeScript Team**: For type safety and developer experience

---

**Built with ❤️ using TypeScript, React, Node.js, and Express**
