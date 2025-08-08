const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🔧 Slack Credentials Setup\n');
console.log('Please enter your Slack app credentials from the dashboard:\n');

function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.trim());
    });
  });
}

async function updateCredentials() {
  try {
    console.log('📋 Get these values from your Slack app dashboard:');
    console.log('   1. Go to "Basic Information"');
    console.log('   2. Find "App Credentials" section\n');

    const clientId = await askQuestion('Enter your SLACK_CLIENT_ID: ');
    const clientSecret = await askQuestion('Enter your SLACK_CLIENT_SECRET: ');

    if (!clientId || !clientSecret) {
      console.log('❌ Both Client ID and Client Secret are required!');
      process.exit(1);
    }

    // Read current .env file
    const envPath = path.join(__dirname, '.env');
    let envContent = fs.readFileSync(envPath, 'utf8');

    // Replace the placeholder values
    envContent = envContent.replace(
      'SLACK_CLIENT_ID=your_slack_client_id_here',
      `SLACK_CLIENT_ID=${clientId}`
    );
    envContent = envContent.replace(
      'SLACK_CLIENT_SECRET=your_slack_client_secret_here',
      `SLACK_CLIENT_SECRET=${clientSecret}`
    );

    // Write back to .env file
    fs.writeFileSync(envPath, envContent);

    console.log('\n✅ Credentials updated successfully!');
    console.log('\n📋 Updated .env file:');
    console.log('   SLACK_CLIENT_ID=' + clientId);
    console.log('   SLACK_CLIENT_SECRET=' + clientSecret.substring(0, 10) + '...');
    
    console.log('\n🚀 Next steps:');
    console.log('   1. Restart the backend server');
    console.log('   2. Visit http://localhost:3001');
    console.log('   3. Click "Connect to Slack"');
    console.log('   4. Test the OAuth flow');

  } catch (error) {
    console.error('❌ Error updating credentials:', error.message);
  } finally {
    rl.close();
  }
}

updateCredentials();
