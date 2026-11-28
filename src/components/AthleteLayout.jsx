import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { 
  LayoutDashboard, User, Activity, Flame,
  Shield, Settings, LogOut, Award, Bell,
  Search, MessageSquare, Sparkles, ChevronDown
} from 'lucide-react';
import './AthleteLayout.css';

import CommandPalette from './CommandPalette';
import SystemPulse from './SystemPulse';
import CopilotDrawer from './CopilotDrawer';
import ThemeToggle from './ThemeToggle';

export function formatDisplayName(rawName) {
  if (!rawName) return 'Athlete';
  if (rawName.includes('@')) {
    rawName = rawName.split('@')[0];
  }
  const cleaned = rawName.replace(/[0-9]+/g, '').replace(/[._-]+/g, ' ').trim();
  if (!cleaned) return 'Athlete';
  
  return cleaned
    .split(' ')
    .filter(Boolean)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

export default function AthleteLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const { notifications, unreadCount, wsStatus, markAsRead } = useNotifications();
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        setIsPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!user || user.role !== 'ATHLETE') {
    return null;
  }

  const displayName = formatDisplayName(user.name);

  const menuItems = [
    { name: 'Dashboard', path: '/athlete/dashboard', icon: <LayoutDashboard size={18} /> },
    { name: 'My Showcase', path: '/athlete/profile', icon: <User size={18} /> },
    { name: 'Talent Feed', path: '/athlete/performance', icon: <Flame size={18} /> },
    { name: 'AI Coach', path: '/athlete/coach', icon: <MessageSquare size={18} /> },
    { name: 'Scout Network', path: '/athlete/scout-network', icon: <Shield size={18} /> },
    { name: 'Settings', path: '/athlete/settings', icon: <Settings size={18} /> },
  ];

  return (
    <div className="athlete-os-shell theme-athlete">
      <CommandPalette isOpen={isPaletteOpen} onClose={() => setIsPaletteOpen(false)} />
      <CopilotDrawer isOpen={isCopilotOpen} onClose={() => setIsCopilotOpen(false)} />

      {/* --- Sidebar --- */}
      <aside className="athlete-os-sidebar">
        <div className="sidebar-brand" onClick={() => navigate('/athlete/dashboard')} style={{ cursor: 'pointer' }}>
          <div className="brand-icon">
            <Award size={20} />
          </div>
          <div className="brand-text">
            <h1>GR RADAR</h1>
            <span>ATHLETE OS v2.0</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <Link 
              key={item.path} 
              to={item.path} 
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.name}</span>
              {location.pathname === item.path && <div className="nav-active-indicator" />}
            </Link>
          ))}
        </nav>

        <div style={{ padding: '1rem 0' }}>
          <button 
            type="button"
            onClick={() => setIsCopilotOpen(true)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              padding: '0.75rem',
              background: 'var(--gr-badge-bg)',
              border: '1px solid var(--gr-badge-border)',
              borderRadius: '12px',
              color: 'var(--gr-green)',
              fontFamily: 'Rajdhani',
              fontWeight: 700,
              fontSize: '0.85rem',
              cursor: 'pointer',
              letterSpacing: '1px',
              transition: 'all 0.2s ease'
            }}
          >
            <Sparkles size={16} />
            <span>AI COPILOT</span>
          </button>
        </div>

        <button className="sidebar-logout" onClick={logout}>
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </aside>

      {/* --- Main Viewport --- */}
      <div className="athlete-os-main">
        {/* Topbar with Clean Alignment */}
        <header className="athlete-os-topbar">
          <div className="topbar-search">
            <div className="command-bar" onClick={() => setIsPaletteOpen(true)} style={{ cursor: 'pointer' }}>
              <Search size={16} />
              <input type="text" placeholder="Search commands, metrics, scouts..." readOnly />
              <span className="kbd">CTRL + K</span>
            </div>
          </div>

          <div className="topbar-actions" style={{ gap: '1rem' }}>
            <ThemeToggle />

            {/* Quick Copilot Trigger */}
            <button 
              className="topbar-btn"
              onClick={() => setIsCopilotOpen(true)}
              style={{
                width: 'auto',
                padding: '0 0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                background: 'var(--gr-badge-bg)',
                border: '1px solid var(--gr-badge-border)',
                borderRadius: '10px',
                color: 'var(--gr-green)',
                fontSize: '0.75rem',
                fontWeight: 700,
                fontFamily: 'Rajdhani',
                letterSpacing: '1px',
                cursor: 'pointer'
              }}
            >
              <Sparkles size={13} />
              <span>AI COPILOT</span>
            </button>

            {/* Connection Status */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.68rem',
              color: 'var(--gr-text3)',
              fontFamily: 'Space Grotesk, monospace',
              background: 'var(--gr-input-bg)',
              border: '1px solid var(--gr-border)',
              padding: '0.35rem 0.65rem',
              borderRadius: '8px'
            }}>
              <span style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: wsStatus === 'CONNECTED' ? '#00c853' : wsStatus === 'CONNECTING' ? '#ffb020' : '#ff4646',
                boxShadow: wsStatus === 'CONNECTED' ? '0 0 8px #00c853' : 'none'
              }} />
              <span>{wsStatus}</span>
            </div>

            {/* Notification Center */}
            <div className="notification-wrapper">
              <button className="topbar-btn" aria-label="Notifications">
                <Bell size={16} />
                {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
              </button>
              <div className="notif-dropdown">
                <div className="notif-header">TACTICAL UPDATES</div>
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
                    <div className="notif-empty">NO ACTIVE ALERTS</div>
                  )}
                </div>
              </div>
            </div>

            {/* Profile Dropdown with Clean Formatted Name */}
            <div className="profile-wrapper">
              <div className="topbar-user" onClick={() => navigate('/athlete/profile')} style={{ cursor: 'pointer' }}>
                <div className="user-info">
                  <span className="user-name">{displayName}</span>
                  <span className="user-tag">PROSPECT</span>
                </div>
                <div className="user-avatar">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              </div>
              <div className="profile-dropdown">
                <button onClick={() => navigate('/athlete/profile')}><User size={14} /> View Dossier</button>
                <button onClick={() => navigate('/athlete/settings')}><Settings size={14} /> System Config</button>
                <div className="dropdown-divider" />
                <button className="logout-btn" onClick={logout}><LogOut size={14} /> Sign Out</button>
              </div>
            </div>
          </div>
        </header>

        <main className="athlete-os-content">
          {children}
        </main>
        <SystemPulse />
      </div>
    </div>
  );
}
