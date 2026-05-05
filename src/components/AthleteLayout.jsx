import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, User, Activity, 
  Shield, Settings, LogOut, Award, Bell,
  Search
} from 'lucide-react';
import api from '../api/axios';
import './AthleteLayout.css';

import CommandPalette from './CommandPalette';
import SystemPulse from './SystemPulse';

export default function AthleteLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);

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

  // Strict Role Protection
  if (!user || user.role !== 'ATHLETE') {
    return null; // Should be handled by ProtectedRoute, but safety first
  }

  const menuItems = [
    { name: 'Dashboard', path: '/athlete/dashboard', icon: <LayoutDashboard size={20} /> },
    { name: 'My Showcase', path: '/athlete/profile', icon: <User size={20} /> },
    { name: 'Performance', path: '/athlete/performance', icon: <Activity size={20} /> },
    { name: 'Scout Network', path: '/athlete/scout-network', icon: <Shield size={20} /> },
    { name: 'Settings', path: '/athlete/settings', icon: <Settings size={20} /> },
  ];

  useEffect(() => {
    async function fetchNotifications() {
      try {
        const { data } = await api.get('/api/notifications');
        setNotifications(data);
        setUnreadCount(data.filter(n => !n.isRead).length);
      } catch (err) {
        console.error('Failed to sync alerts');
      }
    }
    if (user) fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // Poll every 30s
    return () => clearInterval(interval);
  }, [user]);

  const markRead = async (id) => {
    try {
      await api.post(`/api/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Mark read failed');
    }
  };

  return (
    <div className="athlete-os-shell theme-athlete">
      <CommandPalette isOpen={isPaletteOpen} onClose={() => setIsPaletteOpen(false)} />
      {/* --- Sidebar --- */}
      <aside className="athlete-os-sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon"><Award size={24} color="var(--gr-green)" /></div>
          <div className="brand-text">
            <h1>GR RADAR</h1>
            <span>ATHLETE OS v1.0</span>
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

        <button className="sidebar-logout" onClick={logout}>
          <LogOut size={20} />
          <span>Termination</span>
        </button>
      </aside>

      {/* --- Main Content --- */}
      <div className="athlete-os-main">
        <header className="athlete-os-topbar">
          <div className="topbar-search">
             <div className="command-bar">
                <Search size={16} />
                <input type="text" placeholder="EXECUTE COMMAND (e.g. /train, /scouts)..." />
                <span className="kbd">CTRL + K</span>
             </div>
          </div>
          
          <div className="topbar-actions">
            {/* Notification System */}
            <div className="notification-wrapper">
              <button className="topbar-btn pulsing-notif">
                <Bell size={18} />
                {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
              </button>
              <div className="notif-dropdown">
                <div className="notif-header">TACTICAL UPDATES</div>
                <div className="notif-list">
                  {notifications.length > 0 ? (
                    notifications.map(n => (
                      <div key={n.id} className={`notif-item ${n.isRead ? 'read' : ''}`} onClick={() => markRead(n.id)}>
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

            {/* Profile Menu */}
            <div className="profile-wrapper">
              <div className="topbar-user" onClick={() => navigate('/athlete/profile')}>
                <div className="user-info">
                  <span className="user-name">{user.name}</span>
                  <span className="user-tag">PROSPECT</span>
                </div>
                <div className="user-avatar">
                  {user.name.charAt(0)}
                </div>
              </div>
              <div className="profile-dropdown">
                <button onClick={() => navigate('/athlete/profile')}><User size={14} /> View Dossier</button>
                <button onClick={() => navigate('/athlete/settings')}><Settings size={14} /> System Config</button>
                <div className="dropdown-divider" />
                <button className="logout-btn" onClick={logout}><LogOut size={14} /> Termination</button>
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
