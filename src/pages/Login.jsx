import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Mail, Lock, ArrowRight, Eye, EyeOff, Activity, AlertCircle } from 'lucide-react';
import './Login.css';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.post('/api/auth/login', form);
      const role = data.role?.toUpperCase();
      login({ ...data, role });
      
      if (role === 'ATHLETE') navigate('/athlete/dashboard');
      else if (role === 'SCOUT') navigate('/scout/dashboard');
      else navigate('/feed');
    } catch (err) {
      const errorMsg = !err.response
        ? 'Cannot reach server on localhost:8080. Please check that the backend is running.'
        : (err.response?.data?.message || err.response?.data?.error || 'Invalid email or password. Please verify credentials.');
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = () => {
    setGoogleLoading(true);
    const backendUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
    window.location.href = `${backendUrl}/oauth2/authorization/google`;
  };

  const handleQuickFill = (email, password) => {
    setForm({ email, password });
    setError(null);
  };

  return (
    <div className="auth-page">
      <div className="login-card">
        {/* Top Branding Header */}
        <div className="auth-logo-block">
          <div className="auth-badge">
            <Activity size={12} />
            <span>Sports Social Network</span>
          </div>
          <h1 className="auth-logo-title">GRASSROOTS RADAR</h1>
          <p className="auth-logo-subtitle">Athlete Showcase & Talent Discovery</p>
        </div>

        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: '#ef4444',
            padding: '0.85rem 1.25rem',
            borderRadius: '12px',
            marginBottom: '1.5rem',
            fontSize: '0.85rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem'
          }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* Full-Width Centered Google Sign-In Button */}
        <button 
          type="button" 
          className="btn-google-sso"
          onClick={handleGoogleAuth}
          disabled={googleLoading}
        >
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
          </svg>
          <span>{googleLoading ? 'CONNECTING GOOGLE...' : 'Continue with Google'}</span>
        </button>

        <div className="auth-divider">
          <span>OR SIGN IN WITH EMAIL</span>
        </div>

        <form onSubmit={handleSubmit} className="auth-form-spacious">
          <div className="auth-field">
            <label className="auth-label">Email Address</label>
            <div className="auth-input-container">
              <input 
                type="email"
                className="auth-input"
                placeholder="Enter your email address"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                required
              />
              <Mail size={18} className="input-icon" />
            </div>
          </div>

          <div className="auth-field">
            <label className="auth-label">Password</label>
            <div className="auth-input-container">
              <input 
                type={showPassword ? "text" : "password"}
                className="auth-input"
                placeholder="Enter your password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
              />
              <Lock size={18} className="input-icon" />
              <button 
                type="button" 
                className="toggle-password-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            className="btn-authenticate"
            disabled={loading}
          >
            <span>{loading ? 'AUTHENTICATING...' : 'SIGN IN TO RADAR'}</span>
            <ArrowRight size={18} />
          </button>
        </form>

        {/* Demo Test Profiles */}
        <div style={{ marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid var(--card-border)', textAlign: 'center' }}>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginBottom: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 700 }}>
            Or test with verified demo identities:
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'center' }}>
            <button 
              type="button" 
              className="demo-chip"
              onClick={() => handleQuickFill('ranjit@example.com', 'password')}
            >
              🏏 Athlete (Cricket)
            </button>
            <button 
              type="button" 
              className="demo-chip"
              onClick={() => handleQuickFill('jose@gmail.com', 'password')}
            >
              🎯 Senior Scout
            </button>
          </div>
        </div>

        <div className="auth-footer-prompt">
          <span>Don't have an account?</span>
          <Link to="/register" className="auth-footer-link">Create Account</Link>
        </div>
      </div>
    </div>
  );
}
