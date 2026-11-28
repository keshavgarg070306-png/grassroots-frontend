import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { 
  Users, Search, BarChart3, Settings, 
  LogOut, Radar, Bell, SearchCode, Shield, Award, Sparkles, Flame
} from 'lucide-react';
import './ScoutLayout.css';

import SystemPulse from './SystemPulse';
import CopilotDrawer from './CopilotDrawer';
import ThemeToggle from './ThemeToggle';

export default function ScoutLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);

  const { notifications, unreadCount, wsStatus, markAsRead } = useNotifications();

  useEffect(() => {
    const handleMouseMove = (e) => setCursorPos({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  if (!user || user.role?.toUpperCase() !== 'SCOUT') {
    return null;
  }

  const menuItems = [
    { name: 'Talent Feed', path: '/scout/feed', icon: <Flame size={18} /> },
    { name: 'Prospect Map', path: '/scout/dashboard', icon: <Radar size={18} /> },
    { name: 'Prospects', path: '/scout/prospects', icon: <Users size={18} /> },
    { name: 'Radar Stats', path: '/scout/stats', icon: <BarChart3 size={18} /> },
    { name: 'Settings', path: '/scout/settings', icon: <Settings size={18} /> },
  ];

  return (
    <div className="scout-platform-shell theme-scout">
      <CopilotDrawer isOpen={isCopilotOpen} onClose={() => setIsCopilotOpen(false)} />
      
      <div 
        className="glow-cursor" 
        style={{ left: cursorPos.x, top: cursorPos.y }} 
      />

      {/* Top Navigation Bar */}
      <header className="scout-navbar">
        <div className="navbar-brand" onClick={() => navigate('/scout/dashboard')} style={{ cursor: 'pointer' }}>
          <div className="brand-logo"><SearchCode size={24} color="var(--gr-green)" /></div>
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
              {location.pathname === item.path && <motion.div layoutId="scoutNavIndicator" className="nav-active-pill" />}
            </Link>
          ))}
        </nav>

        <div className="navbar-actions">
          {/* Theme Toggle */}
          <ThemeToggle />

          {/* AI Copilot Launch Button */}
          <button 
            type="button"
            onClick={() => setIsCopilotOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.45rem 0.9rem',
              background: 'var(--gr-badge-bg)',
              border: '1px solid var(--gr-badge-border)',
              borderRadius: '10px',
              color: 'var(--gr-green)',
              fontFamily: 'Rajdhani',
              fontWeight: 700,
              fontSize: '0.8rem',
              letterSpacing: '1px',
              cursor: 'pointer'
            }}
          >
            <Sparkles size={14} />
            <span>AI COPILOT</span>
          </button>

          {/* WebSocket Status Indicator */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.4rem', 
            fontSize: '0.65rem', 
            color: 'var(--gr-text3)', 
            marginRight: '0.5rem', 
            fontFamily: 'monospace',
            background: 'var(--gr-input-bg)',
            border: '1px solid var(--gr-border)',
            padding: '0.35rem 0.65rem',
            borderRadius: '8px'
          }}>
            <div style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: wsStatus === 'CONNECTED' ? '#00c853' : wsStatus === 'CONNECTING' ? '#fcd34d' : '#ff3e3e',
              boxShadow: wsStatus === 'CONNECTED' 
                ? '0 0 8px #00c853' 
                : wsStatus === 'CONNECTING' 
                  ? '0 0 8px #fcd34d' 
                  : '0 0 8px #ff3e3e'
            }} />
            <span>{wsStatus}</span>
          </div>

          {/* Notification System */}
          <div className="notification-wrapper">
            <button className="topbar-btn pulsing-notif">
              <Bell size={18} />
              {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
            </button>
            <div className="notif-dropdown">
              <div className="notif-header">RECRUITMENT TELEMETRY</div>
              <div className="notif-list">
                {notifications.length > 0 ? (
                  notifications.map(n => (
                    <div key={n.id} className={`notif-item ${n.isRead ? 'read' : ''}`} onClick={() => markAsRead(n.id)}>
                      <div className="notif-icon">
                        {n.type === 'SHORTLIST' ? <Shield size={14} /> : <Award size={14} />}
                      </div>
                      <div className="notif-text">
                        <p>{n.message}</p>
                        <span>{new Date(n.createdAt).toLocaleTimeString()}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="notif-empty">NO RECENT ALERTS</div>
                )}
              </div>
            </div>
          </div>

          <div className="scout-profile" onClick={() => navigate('/scout/settings')} style={{ cursor: 'pointer' }}>
            <div className="profile-text">
              <span className="profile-name">{user.name}</span>
              <span className="profile-org">ACADEMY SCOUT</span>
            </div>
            <div className="profile-avatar">
              {user.name.charAt(0)}
            </div>
          </div>

          <button className="scout-logout" onClick={logout} title="Sign Out">
            <LogOut size={18} />
          </button>
        </div>
      </header>

      {/* Content Area */}
      <main className="scout-content">
        {children}
      </main>
      <SystemPulse />
    </div>
  );
}
