import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Navigation.css';

interface Workspace {
  workspace_id: string;
  team_name: string;
  connected_at: string;
}

interface NavigationProps {
  workspaces: Workspace[];
  selectedWorkspace: Workspace | null;
  onWorkspaceChange: (workspace: Workspace) => void;
  onLogout: () => void;
}

const Navigation: React.FC<NavigationProps> = ({
  workspaces,
  selectedWorkspace,
  onWorkspaceChange,
  onLogout
}) => {
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname === path ? 'nav-link active' : 'nav-link';
  };

  return (
    <nav className="navigation">
      <div className="nav-brand">
        <h2>Slack Connect</h2>
      </div>
      
      <div className="nav-links">
        <Link to="/dashboard" className={isActive('/dashboard')}>
          📊 Dashboard
        </Link>
        <Link to="/compose" className={isActive('/compose')}>
          ✏️ Compose
        </Link>
        <Link to="/scheduled" className={isActive('/scheduled')}>
          ⏰ Scheduled
        </Link>
      </div>
      
      <div className="nav-workspace">
        {workspaces.length > 1 ? (
          <select 
            value={selectedWorkspace?.workspace_id || ''} 
            onChange={(e) => {
              const workspace = workspaces.find(w => w.workspace_id === e.target.value);
              if (workspace) onWorkspaceChange(workspace);
            }}
            className="workspace-selector"
          >
            {workspaces.map(workspace => (
              <option key={workspace.workspace_id} value={workspace.workspace_id}>
                {workspace.team_name}
              </option>
            ))}
          </select>
        ) : (
          <span className="workspace-name">
            {selectedWorkspace?.team_name}
          </span>
        )}
        
        <button onClick={onLogout} className="logout-button">
          🚪 Logout
        </button>
      </div>
    </nav>
  );
};

export default Navigation;
