import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav style={styles.nav}>
      {/* Left — App branding */}
      <span style={styles.brand}>🎯 Grassroots Radar</span>

      {/* Right — user info + logout */}
      {user && (
        <div style={styles.right}>
          <span style={styles.userInfo}>
            {user.name}&nbsp;
            <span style={styles.role}>({user.role})</span>
          </span>
          <button style={styles.logoutBtn} onClick={logout}>
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}

const styles = {
  nav: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 1.5rem',
    height: '60px',
    background: 'linear-gradient(90deg, #0f172a 0%, #1e293b 100%)',
    borderBottom: '1px solid #334155',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  brand: {
    fontSize: '1.2rem',
    fontWeight: 700,
    color: '#38bdf8',
    letterSpacing: '0.02em',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  userInfo: {
    color: '#cbd5e1',
    fontSize: '0.9rem',
  },
  role: {
    color: '#94a3b8',
    fontSize: '0.8rem',
  },
  logoutBtn: {
    padding: '0.35rem 1rem',
    borderRadius: '6px',
    border: '1px solid #475569',
    background: 'transparent',
    color: '#f1f5f9',
    cursor: 'pointer',
    fontSize: '0.85rem',
    transition: 'background 0.2s',
  },
};
