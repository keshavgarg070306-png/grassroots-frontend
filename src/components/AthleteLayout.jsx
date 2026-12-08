import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { 
  Flame, User, Shield, MessageSquare, Settings, LogOut, 
  Bell, Award, CheckCircle2, Menu, X, ChevronRight 
} from 'lucide-react';
import './AthleteLayout.css';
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

  const { notifications, unreadCount, markAsRead } = useNotifications();
  const [notifOpen, setNotifOpen] = useState(false);

  if (!user || user.role !== 'ATHLETE') {
    return null;
  }

  const displayName = formatDisplayName(user.name);

  const menuItems = [
    { name: 'Talent Feed', path: '/athlete/feed', icon: <Flame size={18} /> },
    { name: 'My Showcase', path: '/athlete/profile', icon: <User size={18} /> },
    { name: 'Scout Network', path: '/athlete/scout-network', icon: <Shield size={18} /> },
    { name: 'Messages', path: '/athlete/messages', icon: <MessageSquare size={18} /> },
    { name: 'Settings', path: '/athlete/settings', icon: <Settings size={18} /> },
  ];

  return (
    <div className="athlete-platform-shell theme-athlete">
      {/* --- Desktop Sidebar --- */}
      <aside className="athlete-sidebar">
        <div className="sidebar-brand" onClick={() => navigate('/athlete/feed')}>
          <div className="brand-badge">GR</div>
          <div className="brand-text">
            <h1>Grassroots Radar</h1>
            <span>Athlete Network</span>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Main Navigation">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path === '/athlete/feed' && location.pathname === '/athlete/performance');
            return (
              <Link 
                key={item.path} 
                to={item.path} 
                className={`nav-item ${isActive ? 'active' : ''}`}
              >
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.name}</span>
                {isActive && <div className="active-bar" />}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="user-profile-summary">
            <div className="user-avatar-initial">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div className="user-text-info">
              <span className="user-name">{displayName}</span>
              <span className="user-handle">@{user.username || 'athlete'}</span>
            </div>
          </div>

          <button className="sidebar-logout-btn" onClick={logout} aria-label="Sign out">
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* --- Main Viewport --- */}
      <div className="athlete-viewport">
        {/* Top Header Bar */}
        <header className="athlete-topbar">
          <div className="mobile-brand" onClick={() => navigate('/athlete/feed')}>
            <span className="brand-volt">GR</span> RADAR
          </div>

          <div className="topbar-actions">
            <ThemeToggle />

            {/* Notification Center */}
            <div className="notif-wrapper">
              <button 
                className="topbar-icon-btn" 
                onClick={() => setNotifOpen(!notifOpen)}
                aria-label="View notifications"
              >
                <Bell size={18} />
                {unreadCount > 0 && <span className="notif-count-pill">{unreadCount}</span>}
              </button>

              {notifOpen && (
                <div className="notif-menu-panel">
                  <div className="notif-panel-header">
                    <h4>Notifications</h4>
                    <span className="unread-count-text">{unreadCount} unread</span>
                  </div>
                  <div className="notif-items-list">
                    {notifications.length === 0 ? (
                      <p className="notif-empty">No new notifications</p>
                    ) : (
                      notifications.slice(0, 6).map((n) => (
                        <div 
                          key={n.id} 
                          className={`notif-entry ${n.isRead ? 'read' : 'unread'}`}
                          onClick={() => {
                            markAsRead(n.id);
                            setNotifOpen(false);
                            if (n.link) {
                              navigate(n.link.startsWith('/messages') ? `/athlete${n.link}` : n.link);
                            }
                          }}
                        >
                          <p className="notif-title">{n.title}</p>
                          <p className="notif-message">{n.message}</p>
                          <span className="notif-time">{new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <main className="athlete-content-area">
          {children}
        </main>
      </div>

      {/* --- Mobile Bottom Navigation Bar (Screens <= 768px) --- */}
      <nav className="mobile-bottom-nav" aria-label="Mobile Navigation">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path || (item.path === '/athlete/feed' && location.pathname === '/athlete/performance');
          return (
            <Link 
              key={item.path} 
              to={item.path} 
              className={`mobile-nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="mobile-nav-icon">{item.icon}</span>
              <span className="mobile-nav-label">{item.name.replace('Talent ', '').replace('My ', '')}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
