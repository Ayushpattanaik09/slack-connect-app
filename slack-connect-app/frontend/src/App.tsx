import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import './App.css';

// Components
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import MessageComposer from './components/MessageComposer';
import ScheduledMessages from './components/ScheduledMessages';
import Navigation from './components/Navigation';

// Types
interface Workspace {
  workspace_id: string;
  team_name: string;
  connected_at: string;
}

interface AuthState {
  isAuthenticated: boolean;
  workspaces: Workspace[];
  selectedWorkspace: Workspace | null;
}

// API Configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

function App() {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    workspaces: [],
    selectedWorkspace: null
  });
  const [loading, setLoading] = useState(true);

  // Check authentication status on app load
  useEffect(() => {
    checkAuthStatus();
    handleOAuthCallback();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/slack/workspaces`);
      const workspaces = response.data.workspaces;

      setAuthState({
        isAuthenticated: workspaces.length > 0,
        workspaces,
        selectedWorkspace: workspaces.length > 0 ? workspaces[0] : null
      });
    } catch (error) {
      console.error('Error checking auth status:', error);
      setAuthState({
        isAuthenticated: false,
        workspaces: [],
        selectedWorkspace: null
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthCallback = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const success = urlParams.get('success');
    const error = urlParams.get('error');
    const workspace = urlParams.get('workspace');

    if (success === 'true' && workspace) {
      // OAuth successful, refresh auth status
      checkAuthStatus();
      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (error) {
      console.error('OAuth error:', error);
      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  };

  const handleLogin = () => {
    window.location.href = `${API_BASE_URL}/slack/auth`;
  };

  const handleWorkspaceChange = (workspace: Workspace) => {
    setAuthState(prev => ({
      ...prev,
      selectedWorkspace: workspace
    }));
  };

  const handleLogout = () => {
    setAuthState({
      isAuthenticated: false,
      workspaces: [],
      selectedWorkspace: null
    });
  };

  if (loading) {
    return (
      <div className="app-loading">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <Router>
      <div className="App">
        {authState.isAuthenticated && (
          <Navigation
            workspaces={authState.workspaces}
            selectedWorkspace={authState.selectedWorkspace}
            onWorkspaceChange={handleWorkspaceChange}
            onLogout={handleLogout}
          />
        )}

        <main className="main-content">
          <Routes>
            <Route
              path="/login"
              element={
                authState.isAuthenticated ?
                <Navigate to="/dashboard" replace /> :
                <Login onLogin={handleLogin} />
              }
            />
            <Route
              path="/dashboard"
              element={
                authState.isAuthenticated ?
                <Dashboard workspace={authState.selectedWorkspace} /> :
                <Navigate to="/login" replace />
              }
            />
            <Route
              path="/compose"
              element={
                authState.isAuthenticated ?
                <MessageComposer workspace={authState.selectedWorkspace} /> :
                <Navigate to="/login" replace />
              }
            />
            <Route
              path="/scheduled"
              element={
                authState.isAuthenticated ?
                <ScheduledMessages workspace={authState.selectedWorkspace} /> :
                <Navigate to="/login" replace />
              }
            />
            <Route
              path="/"
              element={
                <Navigate to={authState.isAuthenticated ? "/dashboard" : "/login"} replace />
              }
            />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;