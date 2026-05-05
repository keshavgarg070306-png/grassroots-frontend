import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Mail, Lock, ShieldCheck, Zap } from 'lucide-react';
import './Login.css';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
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
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="login-card">
        <div className="auth-logo-block">
          <div className="auth-logo-title">GR RADAR</div>
          <div className="auth-logo-subtitle">Precision Scouting & Performance Analytics</div>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <h2>Login</h2>
          
          {error && (
            <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '0.75rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.8rem', textAlign: 'center' }}>
              {error}
            </div>
          )}

          <div className="auth-field">
            <label className="auth-label">Email Address</label>
            <div className="auth-input-container">
              <input 
                type="email" 
                className="auth-input" 
                placeholder="name@organization.com"
                value={form.email}
                onChange={e => setForm({...form, email: e.target.value})}
                required 
              />
            </div>
          </div>

          <div className="auth-field">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <label className="auth-label" style={{ marginBottom: 0 }}>Password</label>
              <span style={{ fontSize: '0.65rem', color: '#555', cursor: 'pointer' }}>Forgot password?</span>
            </div>
            <div className="auth-input-container">
              <input 
                type="password" 
                className="auth-input" 
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm({...form, password: e.target.value})}
                required 
              />
            </div>
          </div>

          <button className="btn-authenticate" type="submit" disabled={loading}>
            {loading ? 'Authenticating...' : 'Authenticate →'}
          </button>

          <p className="auth-footer">
            New to the platform? <Link to="/register">Request Access</Link>
          </p>

          <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center', gap: '1.5rem', opacity: 0.3 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.6rem', color: '#fff' }}>
              <ShieldCheck size={12} /> ENCRYPTED
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.6rem', color: '#fff' }}>
              <Zap size={12} /> REAL-TIME
            </div>
          </div>
        </form>
      </div>
      
      <div style={{ position: 'absolute', bottom: '2rem', left: '2rem', color: '#222', fontSize: '0.6rem', letterSpacing: '4px', zIndex: 0 }}>
        SYSTEM_READY
      </div>
    </div>
  );
}
