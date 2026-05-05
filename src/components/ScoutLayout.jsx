import React from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { 
  Users, Search, BarChart3, Settings, 
  LogOut, Radar, Bell, SearchCode
} from 'lucide-react';
import './ScoutLayout.css';

import SystemPulse from './SystemPulse';

export default function ScoutLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [cursorPos, setCursorPos] = React.useState({ x: 0, y: 0 });

  React.useEffect(() => {
    const handleMouseMove = (e) => setCursorPos({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Strict Role Protection
  if (!user || user.role?.toUpperCase() !== 'SCOUT') {
    return null;
  }

  const menuItems = [
    { name: 'Talent Feed', path: '/scout/dashboard', icon: <Radar size={18} /> },
    { name: 'Prospects', path: '/scout/prospects', icon: <Users size={18} /> },
    { name: 'Radar Stats', path: '/scout/stats', icon: <BarChart3 size={18} /> },
    { name: 'Settings', path: '/scout/settings', icon: <Settings size={18} /> },
  ];

  return (
    <div className="scout-platform-shell theme-scout">
      <div 
        className="glow-cursor" 
        style={{ left: cursorPos.x, top: cursorPos.y }} 
      />

      {/* --- Top Navigation Bar --- */}
      <header className="scout-navbar">
        <div className="navbar-brand" onClick={() => navigate('/scout/dashboard')}>
          <div className="brand-logo"><SearchCode size={24} color="var(--sc-blue)" /></div>
          <div className="brand-text">
            <h1>GR RADAR</h1>
            <span>INTEL v4.0</span>
          </div>
        </div>

        <nav className="navbar-links">
          {menuItems.map((item) => (
            <Link 
              key={item.path} 
              to={item.path} 
              className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
            >
              {item.icon}
              <span>{item.name}</span>
              {location.pathname === item.path && <motion.div layoutId="nav-active" className="nav-underline" />}
            </Link>
          ))}
        </nav>

        <div className="navbar-actions">
          <button className="navbar-btn"><Bell size={20} /></button>
          <div className="navbar-user">
            <div className="user-meta">
              <span className="user-name">{user?.name || 'INITIALIZING...'}</span>
              <span className="user-role">SENIOR SCOUT</span>
            </div>
            <div className="user-avatar">{user?.name?.charAt(0) || 'S'}</div>
            <button className="logout-trigger" onClick={logout} title="System Termination">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* --- Main Content Area --- */}
      <main className="scout-platform-content">
        {children}
      </main>
      <SystemPulse />
    </div>
  );
}
