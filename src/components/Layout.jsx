import { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, X, Search, Bell, HelpCircle, LogOut, LayoutDashboard, Film, Users, Microscope, BarChart3, Settings as SettingsIcon, ChevronRight } from 'lucide-react';
import './Layout.css';

/* ── Sidebar Nav Configurations ─────────────────────────── */
const ATHLETE_NAV = [
  { to: '/athlete/dashboard', icon: <LayoutDashboard size={18} />, label: 'Overview' },
  { to: '/athlete/profile',   icon: <Users size={18} />,           label: 'My Showcase' },
  { to: '/athlete/training',  icon: <Microscope size={18} />,      label: 'AI Analysis' },
  { to: '/settings',           icon: <SettingsIcon size={18} />,    label: 'Settings' },
];

const SCOUT_NAV = [
  { to: '/scout/dashboard',   icon: <LayoutDashboard size={18} />, label: 'Operations' },
  { to: '/scout/feed',        icon: <Film size={18} />,            label: 'Talent Feed' },
  { to: '/athletes',          icon: <Search size={18} />,          label: 'Discovery' },
  { to: '/reports',            icon: <BarChart3 size={18} />,       label: 'Reports' },
  { to: '/scouts',             icon: <Users size={18} />,           label: 'Network' },
  { to: '/settings',           icon: <SettingsIcon size={18} />,    label: 'Settings' },
];

function initials(name = '') {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';
}

/* ── Sidebar Component ───────────────────────────────────── */
function Sidebar({ isOpen, onClose, logout, user }) {
  const navItems = user?.role === 'scout' ? SCOUT_NAV : ATHLETE_NAV;

  return (
    <>
      {/* Backdrop for mobile */}
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}
      
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="sidebar-logo-name">
            <span className="sidebar-logo-dot" /> GR RADAR
          </div>
          <div className="sidebar-logo-sub">{user?.role === 'scout' ? 'Professional Scout' : 'Elite Performance'}</div>
          <button className="mobile-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <span className="sidebar-nav-label">
            {user?.role === 'scout' ? 'SCOUTING SYSTEM' : 'ATHLETE SYSTEM'}
          </span>
          {navItems.map(({ to, icon, label }) => (
            <NavLink 
              key={label} 
              to={to} 
              onClick={() => { if(window.innerWidth <= 768) onClose(); }}
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            >
              <span className="sidebar-link-icon">{icon}</span> {label}
            </NavLink>
          ))}
        </nav>

        {user?.role === 'scout' ? (
          <a href="#" className="sidebar-cta">+ New Scouting Report</a>
        ) : (
          <a href="#" className="sidebar-cta">Upload New Reel</a>
        )}


        <div className="sidebar-bottom">
          <button className="sidebar-logout" onClick={logout}>
            <LogOut size={16} />
            Log Out
          </button>
        </div>
      </aside>
    </>
  );
}

/* ── Topbar Component ────────────────────────────────────── */
function Topbar({ user, onMenuClick }) {
  const location = useLocation();
  
  // Get page title from route
  const getPageTitle = () => {
    const path = location.pathname.split('/').pop();
    if (!path) return 'Dashboard';
    return path.charAt(0).toUpperCase() + path.slice(1).replace('-', ' ');
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="mobile-menu-btn" onClick={onMenuClick}>
          <Menu size={24} />
        </button>
        <div className="breadcrumb">
          <span className="breadcrumb-root">GR Radar</span>
          <ChevronRight size={14} className="breadcrumb-sep" />
          <span className="breadcrumb-current">{getPageTitle()}</span>
        </div>
      </div>

      <div className="topbar-right">
        <div className="topbar-search-wrap">
          <Search size={16} className="topbar-search-icon" />
          <input type="text" className="topbar-search" placeholder="Search athletes, metrics..." />
        </div>
        
        <div className="topbar-actions">
          <button className="topbar-icon-btn" title="Notifications"><Bell size={18} /></button>
          <button className="topbar-icon-btn mobile-hide" title="Help"><HelpCircle size={18} /></button>
          
          <div className="topbar-user">
            <div className="topbar-avatar">{initials(user?.name)}</div>
            <span className="topbar-username mobile-hide">{user?.name}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

/* ── Main Layout Wrapper ─────────────────────────────────── */
export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className={`app-layout ${user?.role}-theme`}>
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
        logout={handleLogout} 
        user={user}
      />

      <div className="app-main">
        <Topbar user={user} onMenuClick={() => setSidebarOpen(true)} />
        <main className="app-content dot-grid">
          {children}
        </main>
      </div>
    </div>
  );
}
