import cron from 'node-cron';
import axios from 'axios';
import { DatabaseService, SlackToken } from './db';

console.log('🕐 Initializing scheduled message job system...');

// Run every minute to check for pending messages
cron.schedule('* * * * *', async () => {
  try {
    await processScheduledMessages();
  } catch (error) {
    console.error('Error in scheduled message job:', error);
  }
});

async function processScheduledMessages() {
  try {
    const pendingMessages = await DatabaseService.getPendingMessages();

    if (pendingMessages.length === 0) {
      return;
    }

    console.log(`📨 Processing ${pendingMessages.length} scheduled message(s)...`);

    for (const message of pendingMessages) {
      try {
        // Get token for the workspace
        const token = await DatabaseService.getToken(message.workspace_id);
        if (!token) {
          console.error(`No token found for workspace ${message.workspace_id}`);
          await DatabaseService.updateMessageStatus(
            message.id!,
            'failed',
            'Workspace token not found'
          );
          continue;
        }

        // Ensure token is valid
        const validToken = await ensureValidToken(token);
        if (!validToken) {
          console.error(`Failed to refresh token for workspace ${message.workspace_id}`);
          await DatabaseService.updateMessageStatus(
            message.id!,
            'failed',
            'Failed to refresh access token'
          );
          continue;
        }

        // Send the message
        await sendSlackMessage(validToken.access_token, message.channel_id, message.message_text);

        // Mark as sent
        await DatabaseService.updateMessageStatus(message.id!, 'sent');

        console.log(`✅ Sent scheduled message ${message.id} to channel ${message.channel_name}`);
      } catch (error) {
        console.error(`❌ Failed to send scheduled message ${message.id}:`, error);

        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        await DatabaseService.updateMessageStatus(
          message.id!,
          'failed',
          errorMessage
        );
      }
    }
  } catch (error) {
    console.error('Error processing scheduled messages:', error);
  }
}

// Helper functions (duplicated from slack.ts for independence)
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
      client_id: process.env.SLACK_CLIENT_ID,
      client_secret: process.env.SLACK_CLIENT_SECRET,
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

console.log('✅ Scheduled message job system initialized');