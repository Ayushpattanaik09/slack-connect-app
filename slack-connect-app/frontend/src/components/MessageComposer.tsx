import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './MessageComposer.css';

interface Workspace {
  workspace_id: string;
  team_name: string;
  connected_at: string;
}

interface Channel {
  id: string;
  name: string;
  is_private: boolean;
  is_member: boolean;
}

interface MessageComposerProps {
  workspace: Workspace | null;
}

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

const MessageComposer: React.FC<MessageComposerProps> = ({ workspace }) => {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);
  const [message, setMessage] = useState('');
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledTime, setScheduledTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [channelsLoading, setChannelsLoading] = useState(true);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (workspace) {
      fetchChannels();
    }
  }, [workspace]);

  const fetchChannels = async () => {
    if (!workspace) return;
    
    try {
      setChannelsLoading(true);
      const response = await axios.get(
        `${API_BASE_URL}/slack/channels/${workspace.workspace_id}`
      );
      setChannels(response.data.channels);
    } catch (error) {
      console.error('Error fetching channels:', error);
      setError('Failed to load channels');
    } finally {
      setChannelsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!workspace || !selectedChannel || !message.trim()) {
      setError('Please fill in all required fields');
      return;
    }

    if (isScheduled && !scheduledTime) {
      setError('Please select a scheduled time');
      return;
    }

    if (isScheduled && new Date(scheduledTime) <= new Date()) {
      setError('Scheduled time must be in the future');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (isScheduled) {
        // Schedule message
        await axios.post(`${API_BASE_URL}/slack/schedule-message`, {
          workspaceId: workspace.workspace_id,
          channelId: selectedChannel.id,
          channelName: selectedChannel.name,
          message: message.trim(),
          scheduledTime
        });
        setSuccess('Message scheduled successfully!');
      } else {
        // Send immediate message
        await axios.post(`${API_BASE_URL}/slack/send-message`, {
          workspaceId: workspace.workspace_id,
          channelId: selectedChannel.id,
          message: message.trim()
        });
        setSuccess('Message sent successfully!');
      }
      
      // Reset form
      setMessage('');
      setScheduledTime('');
      setSelectedChannel(null);
    } catch (error: any) {
      console.error('Error sending message:', error);
      setError(error.response?.data?.error || 'Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  const getMinDateTime = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 1); // At least 1 minute in the future
    return now.toISOString().slice(0, 16);
  };

  if (!workspace) {
    return (
      <div className="composer-container">
        <div className="no-workspace">
          <h2>No workspace selected</h2>
          <p>Please connect to a Slack workspace to compose messages.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="composer-container">
      <div className="composer-header">
        <h1>Compose Message</h1>
        <p>Send a message to {workspace.team_name}</p>
      </div>

      <form onSubmit={handleSubmit} className="composer-form">
        <div className="form-group">
          <label htmlFor="channel">Channel</label>
          {channelsLoading ? (
            <div className="loading">Loading channels...</div>
          ) : (
            <select
              id="channel"
              value={selectedChannel?.id || ''}
              onChange={(e) => {
                const channel = channels.find(c => c.id === e.target.value);
                setSelectedChannel(channel || null);
              }}
              required
              className="form-control"
            >
              <option value="">Select a channel</option>
              {channels.map(channel => (
                <option key={channel.id} value={channel.id}>
                  #{channel.name} {channel.is_private ? '(Private)' : ''}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="message">Message</label>
          <textarea
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your message here..."
            required
            className="form-control message-textarea"
            rows={4}
          />
          <div className="character-count">
            {message.length} characters
          </div>
        </div>

        <div className="form-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={isScheduled}
              onChange={(e) => setIsScheduled(e.target.checked)}
            />
            Schedule for later
          </label>
        </div>

        {isScheduled && (
          <div className="form-group">
            <label htmlFor="scheduledTime">Scheduled Time</label>
            <input
              type="datetime-local"
              id="scheduledTime"
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
              min={getMinDateTime()}
              required
              className="form-control"
            />
          </div>
        )}

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <div className="form-actions">
          <button
            type="submit"
            disabled={loading || !selectedChannel || !message.trim()}
            className="submit-button"
          >
            {loading ? 'Sending...' : isScheduled ? 'Schedule Message' : 'Send Now'}
          </button>

          <button
            type="button"
            onClick={() => {
              setMessage('');
              setScheduledTime('');
              setSelectedChannel(null);
              setIsScheduled(false);
              setError('');
              setSuccess('');
            }}
            className="reset-button"
          >
            Reset
          </button>
        </div>
      </form>
    </div>
  );
};

export default MessageComposer;
