import React from 'react';
import './Login.css';

interface LoginProps {
  onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>Slack Connect</h1>
          <p>Schedule and send messages to your Slack workspace</p>
        </div>
        
        <div className="login-content">
          <div className="feature-list">
            <div className="feature-item">
              <span className="feature-icon">📨</span>
              <span>Send immediate messages</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">⏰</span>
              <span>Schedule messages for later</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">📋</span>
              <span>Manage scheduled messages</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🔒</span>
              <span>Secure OAuth authentication</span>
            </div>
          </div>
          
          <button 
            className="slack-login-button"
            onClick={onLogin}
          >
            <img 
              src="https://a.slack-edge.com/80588/marketing/img/icons/icon_slack_hash_colored.png" 
              alt="Slack" 
              className="slack-icon"
            />
            Connect to Slack
          </button>
          
          <p className="login-disclaimer">
            By connecting, you authorize this app to send messages on your behalf.
            Your credentials are securely stored and never shared.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
