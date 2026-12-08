import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { 
  Flame, Radar, Users, MessageSquare, BarChart3, Settings, 
  LogOut, Bell, Shield, Award, User
} from 'lucide-react';
import './ScoutLayout.css';
import ThemeToggle from './ThemeToggle';

export default function ScoutLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const { notifications, unreadCount, markAsRead } = useNotifications();
  const [notifOpen, setNotifOpen] = useState(false);

  if (!user || user.role?.toUpperCase() !== 'SCOUT') {
    return null;
  }

  const menuItems = [
    { name: 'Talent Feed', path: '/scout/feed', icon: <Flame size={18} /> },
    { name: 'Discover', path: '/scout/dashboard', icon: <Radar size={18} /> },
    { name: 'Prospects', path: '/scout/prospects', icon: <Users size={18} /> },
    { name: 'Messages', path: '/scout/messages', icon: <MessageSquare size={18} /> },
    { name: 'My Profile', path: '/scout/profile', icon: <User size={18} /> },
    { name: 'Settings', path: '/scout/settings', icon: <Settings size={18} /> },
  ];

  return (
    <div className="scout-platform-shell theme-scout">
      {/* Top Navigation Bar */}
      <header className="scout-navbar">
        <div className="navbar-brand" onClick={() => navigate('/scout/feed')} style={{ cursor: 'pointer' }}>
          <div className="brand-badge">GR</div>
          <div className="brand-text">
            <h1>Grassroots Radar</h1>
            <span>Scout Platform</span>
          </div>
        </div>

        <nav className="navbar-links" aria-label="Scout Navigation">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link 
                key={item.path} 
                to={item.path} 
                className={`nav-link ${isActive ? 'active' : ''}`}
              >
                <span className="nav-icon">{item.icon}</span>
                <span>{item.name}</span>
                {isActive && <div className="active-underline" />}
              </Link>
            );
          })}
        </nav>

        <div className="navbar-actions">
          <ThemeToggle />

          {/* Notification Bell */}
          <div className="notif-wrapper">
            <button 
              className="navbar-icon-btn" 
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
                            navigate(n.link.startsWith('/messages') ? `/scout${n.link}` : n.link);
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

          {/* User & Sign Out */}
          <div className="scout-user-badge">
            <span className="scout-user-name">{user.name}</span>
            <button className="logout-btn" onClick={logout} title="Sign Out">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="scout-content-container">
        {children}
      </main>

      {/* Mobile Bottom Navigation (Screens <= 768px) */}
      <nav className="mobile-scout-bottom-nav" aria-label="Mobile Navigation">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link 
              key={item.path} 
              to={item.path} 
              className={`mobile-scout-nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="mobile-nav-icon">{item.icon}</span>
              <span className="mobile-nav-label">{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
