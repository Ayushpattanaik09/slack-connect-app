import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

interface Workspace {
  workspace_id: string;
  team_name: string;
  connected_at: string;
}

interface ScheduledMessage {
  id: number;
  channel_name: string;
  message_text: string;
  scheduled_time: string;
  status: string;
}

interface DashboardProps {
  workspace: Workspace | null;
}

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

const Dashboard: React.FC<DashboardProps> = ({ workspace }) => {
  const [scheduledMessages, setScheduledMessages] = useState<ScheduledMessage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (workspace) {
      fetchScheduledMessages();
    }
  }, [workspace]);

  const fetchScheduledMessages = async () => {
    if (!workspace) return;
    
    try {
      const response = await axios.get(
        `${API_BASE_URL}/slack/scheduled-messages/${workspace.workspace_id}`
      );
      setScheduledMessages(response.data.messages);
    } catch (error) {
      console.error('Error fetching scheduled messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const pendingMessages = scheduledMessages.filter(msg => msg.status === 'pending');
  const recentMessages = scheduledMessages
    .filter(msg => msg.status === 'sent')
    .slice(0, 5);

  if (!workspace) {
    return (
      <div className="dashboard-container">
        <div className="no-workspace">
          <h2>No workspace selected</h2>
          <p>Please connect to a Slack workspace to continue.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Welcome to {workspace.team_name}</p>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-number">{pendingMessages.length}</div>
          <div className="stat-label">Pending Messages</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{scheduledMessages.filter(msg => msg.status === 'sent').length}</div>
          <div className="stat-label">Messages Sent</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{scheduledMessages.filter(msg => msg.status === 'failed').length}</div>
          <div className="stat-label">Failed Messages</div>
        </div>
      </div>

      <div className="dashboard-actions">
        <Link to="/compose" className="action-card">
          <div className="action-icon">✏️</div>
          <div className="action-content">
            <h3>Compose Message</h3>
            <p>Send a message immediately or schedule it for later</p>
          </div>
        </Link>
        
        <Link to="/scheduled" className="action-card">
          <div className="action-icon">⏰</div>
          <div className="action-content">
            <h3>Scheduled Messages</h3>
            <p>View and manage all your scheduled messages</p>
          </div>
        </Link>
      </div>

      <div className="dashboard-content">
        <div className="content-section">
          <h2>Upcoming Messages</h2>
          {loading ? (
            <div className="loading">Loading...</div>
          ) : pendingMessages.length > 0 ? (
            <div className="message-list">
              {pendingMessages.slice(0, 3).map(message => (
                <div key={message.id} className="message-item">
                  <div className="message-channel">#{message.channel_name}</div>
                  <div className="message-text">{message.message_text}</div>
                  <div className="message-time">
                    {new Date(message.scheduled_time).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>No upcoming messages</p>
              <Link to="/compose">Schedule your first message</Link>
            </div>
          )}
        </div>

        <div className="content-section">
          <h2>Recent Activity</h2>
          {recentMessages.length > 0 ? (
            <div className="message-list">
              {recentMessages.map(message => (
                <div key={message.id} className="message-item sent">
                  <div className="message-channel">#{message.channel_name}</div>
                  <div className="message-text">{message.message_text}</div>
                  <div className="message-time">
                    Sent {new Date(message.scheduled_time).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>No recent activity</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
