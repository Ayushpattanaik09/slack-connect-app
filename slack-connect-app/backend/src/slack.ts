import express from 'express';
import axios from 'axios';
import { DatabaseService, SlackToken, ScheduledMessage } from './db';
import {
  validateSendMessage,
  validateScheduleMessage,
  validateCancelMessage,
  rateLimitMiddleware
} from './middleware/validation';

const router = express.Router();

// Apply rate limiting to all routes
router.use(rateLimitMiddleware(50, 60000)); // 50 requests per minute

// Slack OAuth configuration
const SLACK_CLIENT_ID = process.env.SLACK_CLIENT_ID;
const SLACK_CLIENT_SECRET = process.env.SLACK_CLIENT_SECRET;
const SLACK_REDIRECT_URI = process.env.SLACK_REDIRECT_URI || 'http://localhost:3000/api/slack/oauth/callback';
const SLACK_SCOPES = 'chat:write,channels:read,groups:read,im:read,mpim:read';

// OAuth endpoints
router.get('/auth', (_req, res) => {
  if (!SLACK_CLIENT_ID) {
    return res.status(500).json({ error: 'Slack client ID not configured' });
  }

  const authUrl = `https://slack.com/oauth/v2/authorize?client_id=${SLACK_CLIENT_ID}&scope=${SLACK_SCOPES}&redirect_uri=${encodeURIComponent(SLACK_REDIRECT_URI)}`;
  res.redirect(authUrl);
});

router.get('/oauth/callback', async (req, res) => {
  const { code, error } = req.query;

  if (error) {
    console.error('OAuth error:', error);
    return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3001'}?error=oauth_failed`);
  }

  if (!code) {
    return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3001'}?error=no_code`);
  }

  try {
    // Exchange code for access token
    const tokenResponse = await axios.post('https://slack.com/api/oauth.v2.access', {
      client_id: SLACK_CLIENT_ID,
      client_secret: SLACK_CLIENT_SECRET,
      code,
      redirect_uri: SLACK_REDIRECT_URI
    }, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });

    const tokenData = tokenResponse.data;

    if (!tokenData.ok) {
      console.error('Token exchange failed:', tokenData.error);
      return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3001'}?error=token_exchange_failed`);
    }

    // Save token to database
    const slackToken: SlackToken = {
      workspace_id: tokenData.team.id,
      team_name: tokenData.team.name,
      access_token: tokenData.access_token,
      refresh_token: tokenData.refresh_token,
      token_type: tokenData.token_type || 'Bearer',
      scope: tokenData.scope,
      expires_at: tokenData.expires_in ? Date.now() + (tokenData.expires_in * 1000) : undefined
    };

    await DatabaseService.saveToken(slackToken);

    // Redirect to frontend with success
    res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3001'}?success=true&workspace=${encodeURIComponent(tokenData.team.name)}`);
  } catch (error) {
    console.error('OAuth callback error:', error);
    res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3001'}?error=callback_failed`);
  }
});

// Get connected workspaces
router.get('/workspaces', async (_req, res) => {
  try {
    const tokens = await DatabaseService.getAllTokens();
    const workspaces = tokens.map(token => ({
      workspace_id: token.workspace_id,
      team_name: token.team_name,
      connected_at: token.created_at
    }));
    res.json({ workspaces });
  } catch (error) {
    console.error('Error fetching workspaces:', error);
    res.status(500).json({ error: 'Failed to fetch workspaces' });
  }
});

// Get channels for a workspace
router.get('/channels/:workspaceId', async (req, res) => {
  const { workspaceId } = req.params;

  try {
    const token = await DatabaseService.getToken(workspaceId);
    if (!token) {
      return res.status(404).json({ error: 'Workspace not found' });
    }

    // Check if token needs refresh
    const validToken = await ensureValidToken(token);
    if (!validToken) {
      return res.status(401).json({ error: 'Failed to refresh token' });
    }

    // Fetch channels from Slack API
    const channels = await fetchSlackChannels(validToken.access_token);
    res.json({ channels });
  } catch (error) {
    console.error('Error fetching channels:', error);
    res.status(500).json({ error: 'Failed to fetch channels' });
  }
});

// Send immediate message
router.post('/send-message', validateSendMessage, async (req, res) => {
  const { workspaceId, channelId, message } = req.body;

  try {
    const token = await DatabaseService.getToken(workspaceId);
    if (!token) {
      return res.status(404).json({ error: 'Workspace not found' });
    }

    const validToken = await ensureValidToken(token);
    if (!validToken) {
      return res.status(401).json({ error: 'Failed to refresh token' });
    }

    const result = await sendSlackMessage(validToken.access_token, channelId, message);
    res.json({ success: true, messageId: result.ts });
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// Schedule message
router.post('/schedule-message', validateScheduleMessage, async (req, res) => {
  const { workspaceId, channelId, channelName, message, scheduledTime } = req.body;
  const scheduleDate = new Date(scheduledTime);

  try {
    const token = await DatabaseService.getToken(workspaceId);
    if (!token) {
      return res.status(404).json({ error: 'Workspace not found' });
    }

    const scheduledMessage: ScheduledMessage = {
      workspace_id: workspaceId,
      channel_id: channelId,
      channel_name: channelName,
      message_text: message,
      scheduled_time: scheduleDate.toISOString(),
      status: 'pending'
    };

    const messageId = await DatabaseService.saveScheduledMessage(scheduledMessage);
    res.json({ success: true, messageId });
  } catch (error) {
    console.error('Error scheduling message:', error);
    res.status(500).json({ error: 'Failed to schedule message' });
  }
});

// Get scheduled messages
router.get('/scheduled-messages/:workspaceId', async (req, res) => {
  const { workspaceId } = req.params;

  try {
    const messages = await DatabaseService.getScheduledMessages(workspaceId);
    res.json({ messages });
  } catch (error) {
    console.error('Error fetching scheduled messages:', error);
    res.status(500).json({ error: 'Failed to fetch scheduled messages' });
  }
});

// Cancel scheduled message
router.delete('/scheduled-messages/:messageId', validateCancelMessage, async (req, res) => {
  const { messageId } = req.params;
  const { workspaceId } = req.body;

  try {
    const success = await DatabaseService.cancelScheduledMessage(parseInt(messageId), workspaceId);
    if (success) {
      res.json({ success: true });
    } else {
      res.status(404).json({ error: 'Message not found or already sent' });
    }
  } catch (error) {
    console.error('Error cancelling message:', error);
    res.status(500).json({ error: 'Failed to cancel message' });
  }
});

// Helper functions
async function ensureValidToken(token: SlackToken): Promise<SlackToken | null> {
  // If no expiration time, assume token is valid
  if (!token.expires_at) {
    return token;
  }

  // Check if token is still valid (with 5 minute buffer)
  const now = Date.now();
  const buffer = 5 * 60 * 1000; // 5 minutes

  if (token.expires_at > now + buffer) {
    return token;
  }

  // Token is expired or about to expire, try to refresh
  if (!token.refresh_token) {
    console.error('Token expired and no refresh token available');
    return null;
  }

  try {
    const refreshResponse = await axios.post('https://slack.com/api/oauth.v2.access', {
      client_id: SLACK_CLIENT_ID,
      client_secret: SLACK_CLIENT_SECRET,
      grant_type: 'refresh_token',
      refresh_token: token.refresh_token
    }, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });

    const refreshData = refreshResponse.data;

    if (!refreshData.ok) {
      console.error('Token refresh failed:', refreshData.error);
      return null;
    }

    // Update token in database
    const updatedToken: SlackToken = {
      ...token,
      access_token: refreshData.access_token,
      refresh_token: refreshData.refresh_token || token.refresh_token,
      expires_at: refreshData.expires_in ? Date.now() + (refreshData.expires_in * 1000) : undefined
    };

    await DatabaseService.saveToken(updatedToken);
    return updatedToken;
  } catch (error) {
    console.error('Error refreshing token:', error);
    return null;
  }
}

async function fetchSlackChannels(accessToken: string) {
  const channels = [];
  let cursor = '';

  do {
    const response = await axios.get('https://slack.com/api/conversations.list', {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      params: {
        types: 'public_channel,private_channel',
        limit: 100,
        cursor: cursor || undefined
      }
    });

    if (!response.data.ok) {
      throw new Error(`Slack API error: ${response.data.error}`);
    }

    channels.push(...response.data.channels.map((channel: any) => ({
      id: channel.id,
      name: channel.name,
      is_private: channel.is_private,
      is_member: channel.is_member
    })));

    cursor = response.data.response_metadata?.next_cursor || '';
  } while (cursor);

  return channels;
}

async function sendSlackMessage(accessToken: string, channelId: string, message: string) {
  const response = await axios.post('https://slack.com/api/chat.postMessage', {
    channel: channelId,
    text: message
  }, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    }
  });

  if (!response.data.ok) {
    throw new Error(`Slack API error: ${response.data.error}`);
  }

  return response.data;
}

export default router;