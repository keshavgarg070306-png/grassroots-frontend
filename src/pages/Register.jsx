import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { User, Shield, Zap, ChevronRight, CheckCircle } from 'lucide-react';
import './Login.css'; // Reusing base styles

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ 
    name: '', 
    email: '', 
    password: '', 
    role: 'ATHLETE' 
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.post('/api/auth/register', form);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">
      {/* Left Side: Visual/Context */}
      <div className="register-visual">
        <div className="visual-content">
          <div style={{ color: 'var(--gr-green)', marginBottom: '1rem' }}><Zap size={32} /></div>
          <h1 style={{ color: '#fff', fontFamily: 'Rajdhani', fontWeight: 800 }}>AUTHORITY ON THE FIELD</h1>
          <p style={{ color: '#888', fontSize: '0.9rem', lineHeight: 1.6 }}>
            Bridge the gap to professional recruitment. Access elite performance metrics, radar analytics, and a global network of verified scouts.
          </p>
        </div>
      </div>

      {/* Right Side: Form */}
      <div className="register-form-side">
        <div style={{ maxWidth: '400px' }}>
          <div className="auth-logo-block" style={{ textAlign: 'left', marginBottom: '2rem' }}>
            <div className="auth-logo-title" style={{ fontSize: '1.5rem' }}>GR RADAR</div>
            <div className="auth-logo-subtitle">Create Account</div>
          </div>

          <form onSubmit={handleSubmit}>
            <label className="auth-label">Select Your Role</label>
            <div className="role-selector">
              <div 
                className={`role-card ${form.role === 'ATHLETE' ? 'active' : ''}`}
                onClick={() => setForm({...form, role: 'ATHLETE'})}
              >
                <User size={24} color={form.role === 'ATHLETE' ? 'var(--gr-green)' : '#444'} />
                <h4>Athlete</h4>
              </div>
              <div 
                className={`role-card ${form.role === 'SCOUT' ? 'active' : ''}`}
                onClick={() => setForm({...form, role: 'SCOUT'})}
              >
                <Shield size={24} color={form.role === 'SCOUT' ? 'var(--gr-green)' : '#444'} />
                <h4>Scout</h4>
              </div>
            </div>

            <div className="auth-field">
              <label className="auth-label">Full Name</label>
              <input 
                type="text" 
                className="auth-input" 
                placeholder="Enter your full name"
                value={form.name}
                onChange={e => setForm({...form, name: e.target.value})}
                required 
              />
            </div>

            <div className="auth-field">
              <label className="auth-label">Email Address</label>
              <input 
                type="email" 
                className="auth-input" 
                placeholder="scout@elitepro.com"
                value={form.email}
                onChange={e => setForm({...form, email: e.target.value})}
                required 
              />
            </div>

            <div className="auth-field">
              <label className="auth-label">Password</label>
              <input 
                type="password" 
                className="auth-input" 
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm({...form, password: e.target.value})}
                required 
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', margin: '2rem 0' }}>
              <input type="checkbox" required />
              <span style={{ fontSize: '0.75rem', color: '#666' }}>
                I agree to the <span style={{ color: '#fff' }}>Terms of Service</span> and <span style={{ color: '#fff' }}>Privacy Policy</span>.
              </span>
            </div>

            <button className="btn-authenticate" type="submit" disabled={loading}>
              {loading ? 'Initializing...' : 'Initialize Profile →'}
            </button>

            <p className="auth-footer">
              Already part of the radar? <Link to="/login">Sign In</Link>
            </p>
          </form>

          <div style={{ marginTop: '3rem', fontSize: '0.65rem', color: '#333', textAlign: 'center' }}>
            <Shield size={12} /> SECURE PROFESSIONAL NETWORK 256-BIT AES
          </div>
        </div>
      </div>
    </div>
  );
}
