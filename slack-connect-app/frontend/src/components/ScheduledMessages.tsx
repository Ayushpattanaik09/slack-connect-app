import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './ScheduledMessages.css';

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
  status: 'pending' | 'sent' | 'failed' | 'cancelled';
  created_at: string;
  sent_at?: string;
  error_message?: string;
}

interface ScheduledMessagesProps {
  workspace: Workspace | null;
}

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

const ScheduledMessages: React.FC<ScheduledMessagesProps> = ({ workspace }) => {
  const [messages, setMessages] = useState<ScheduledMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'sent' | 'failed' | 'cancelled'>('all');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (workspace) {
      fetchMessages();
    }
  }, [workspace]);

  const fetchMessages = async () => {
    if (!workspace) return;
    
    try {
      setLoading(true);
      const response = await axios.get(
        `${API_BASE_URL}/slack/scheduled-messages/${workspace.workspace_id}`
      );
      setMessages(response.data.messages);
    } catch (error) {
      console.error('Error fetching messages:', error);
      setError('Failed to load scheduled messages');
    } finally {
      setLoading(false);
    }
  };

  const cancelMessage = async (messageId: number) => {
    if (!workspace) return;
    
    try {
      await axios.delete(`${API_BASE_URL}/slack/scheduled-messages/${messageId}`, {
        data: { workspaceId: workspace.workspace_id }
      });
      
      setSuccess('Message cancelled successfully');
      fetchMessages(); // Refresh the list
    } catch (error: any) {
      console.error('Error cancelling message:', error);
      setError(error.response?.data?.error || 'Failed to cancel message');
    }
  };

  const filteredMessages = messages.filter(message => {
    if (filter === 'all') return true;
    return message.status === filter;
  });

  const getStatusBadge = (status: ScheduledMessage['status']) => {
    const badges = {
      pending: { class: 'status-pending', text: '⏳ Pending' },
      sent: { class: 'status-sent', text: '✅ Sent' },
      failed: { class: 'status-failed', text: '❌ Failed' },
      cancelled: { class: 'status-cancelled', text: '🚫 Cancelled' }
    };
    
    const badge = badges[status];
    return <span className={`status-badge ${badge.class}`}>{badge.text}</span>;
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const isMessageCancellable = (message: ScheduledMessage) => {
    return message.status === 'pending' && new Date(message.scheduled_time) > new Date();
  };

  if (!workspace) {
    return (
      <div className="scheduled-container">
        <div className="no-workspace">
          <h2>No workspace selected</h2>
          <p>Please connect to a Slack workspace to view scheduled messages.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="scheduled-container">
      <div className="scheduled-header">
        <h1>Scheduled Messages</h1>
        <p>Manage your scheduled messages for {workspace.team_name}</p>
        <Link to="/compose" className="compose-link">
          ✏️ Compose New Message
        </Link>
      </div>

      <div className="scheduled-filters">
        <button
          className={filter === 'all' ? 'filter-button active' : 'filter-button'}
          onClick={() => setFilter('all')}
        >
          All ({messages.length})
        </button>
        <button
          className={filter === 'pending' ? 'filter-button active' : 'filter-button'}
          onClick={() => setFilter('pending')}
        >
          Pending ({messages.filter(m => m.status === 'pending').length})
        </button>
        <button
          className={filter === 'sent' ? 'filter-button active' : 'filter-button'}
          onClick={() => setFilter('sent')}
        >
          Sent ({messages.filter(m => m.status === 'sent').length})
        </button>
        <button
          className={filter === 'failed' ? 'filter-button active' : 'filter-button'}
          onClick={() => setFilter('failed')}
        >
          Failed ({messages.filter(m => m.status === 'failed').length})
        </button>
        <button
          className={filter === 'cancelled' ? 'filter-button active' : 'filter-button'}
          onClick={() => setFilter('cancelled')}
        >
          Cancelled ({messages.filter(m => m.status === 'cancelled').length})
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <div className="messages-content">
        {loading ? (
          <div className="loading">Loading messages...</div>
        ) : filteredMessages.length > 0 ? (
          <div className="messages-list">
            {filteredMessages.map(message => (
              <div key={message.id} className="message-card">
                <div className="message-header">
                  <div className="message-channel">#{message.channel_name}</div>
                  {getStatusBadge(message.status)}
                </div>
                
                <div className="message-text">{message.message_text}</div>
                
                <div className="message-details">
                  <div className="message-time">
                    <strong>Scheduled:</strong> {formatDateTime(message.scheduled_time)}
                  </div>
                  {message.sent_at && (
                    <div className="message-time">
                      <strong>Sent:</strong> {formatDateTime(message.sent_at)}
                    </div>
                  )}
                  {message.error_message && (
                    <div className="error-details">
                      <strong>Error:</strong> {message.error_message}
                    </div>
                  )}
                </div>
                
                {isMessageCancellable(message) && (
                  <div className="message-actions">
                    <button
                      onClick={() => cancelMessage(message.id)}
                      className="cancel-button"
                    >
                      Cancel Message
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h3>No {filter === 'all' ? '' : filter} messages found</h3>
            <p>
              {filter === 'all' 
                ? "You haven't scheduled any messages yet." 
                : `No ${filter} messages to display.`
              }
            </p>
            <Link to="/compose" className="compose-button">
              Schedule Your First Message
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default ScheduledMessages;
