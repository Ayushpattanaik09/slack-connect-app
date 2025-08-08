console.log('Starting Slack Connect Backend...');

try {
  // Load environment variables first
  require('dotenv').config();
  console.log('Environment variables loaded');
  
  // Try to load the main app
  console.log('Loading main application...');
  require('./dist/app.js');
  console.log('Application loaded successfully');
} catch (error) {
  console.error('Error starting application:');
  console.error('Message:', error.message);
  console.error('Stack:', error.stack);
  process.exit(1);
}
