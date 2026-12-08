import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { User, Shield, Zap, Mail, Lock, ArrowRight, Eye, EyeOff, AlertCircle, MapPin } from 'lucide-react';
import './Login.css';

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ 
    name: '', 
    email: '', 
    password: '', 
    role: 'ATHLETE',
    scoutSecret: '',
    sport: 'Cricket',
    ageGroup: 'U19',
    city: '',
    state: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState(null);

  const sports = [
    { key: 'Cricket', label: 'Cricket' },
    { key: 'Football', label: 'Football' },
    { key: 'Basketball', label: 'Basketball' },
    { key: 'Badminton', label: 'Badminton' },
    { key: 'Athletics', label: 'Athletics' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.post('/api/auth/register', form);
      const role = data.role?.toUpperCase();
      login({ ...data, role });
      
      if (role === 'ATHLETE') navigate('/athlete/dashboard');
      else if (role === 'SCOUT') navigate('/scout/dashboard');
      else navigate('/feed');
    } catch (err) {
      console.error('Registration error:', err);
      const msg = !err.response
        ? 'Cannot reach server on localhost:8080. Please check that the backend is running.'
        : (err.response?.data?.message || err.response?.data?.error || 'Registration failed. Please check your details.');
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = () => {
    setGoogleLoading(true);
    const backendUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
    window.location.href = `${backendUrl}/oauth2/authorization/google`;
  };

  return (
    <div className="auth-page">
      <div className="register-card-spacious">
        {/* Top Header */}
        <div className="auth-logo-block">
          <div className="auth-badge">
            <Zap size={13} />
            <span>Join Grassroots Radar</span>
          </div>
          <h1 className="auth-logo-title">CREATE YOUR ACCOUNT</h1>
          <p className="auth-logo-subtitle">
            Connect as an athlete to showcase your game, or as a scout to discover emerging talent.
          </p>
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

        {/* Full Width Google SSO Button */}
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
          <span>OR ENTER ACCOUNT DETAILS</span>
        </div>

        <form onSubmit={handleSubmit} className="auth-form-spacious">
          
          {/* Account Role Selector */}
          <div className="auth-field">
            <label className="auth-label">Account Role</label>
            <div className="role-selector-grid">
              <button
                type="button"
                className={`role-option-card ${form.role === 'ATHLETE' ? 'active' : ''}`}
                onClick={() => setForm({ ...form, role: 'ATHLETE' })}
              >
                <User size={20} />
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.92rem' }}>ATHLETE</div>
                  <div style={{ fontSize: '0.72rem', opacity: 0.8 }}>Upload reels & get scouted</div>
                </div>
              </button>

              <button
                type="button"
                className={`role-option-card ${form.role === 'SCOUT' ? 'active' : ''}`}
                onClick={() => setForm({ ...form, role: 'SCOUT' })}
              >
                <Shield size={20} />
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.92rem' }}>SCOUT / CLUB</div>
                  <div style={{ fontSize: '0.72rem', opacity: 0.8 }}>Discover verified talent</div>
                </div>
              </button>
            </div>
          </div>

          {/* Scout Authorization Key (Required by backend for SCOUT role) */}
          {form.role === 'SCOUT' && (
            <div className="auth-field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                <label className="auth-label" style={{ margin: 0 }}>Scout Authorization Key</label>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, scoutSecret: 'GRASSROOTS_SCOUT_KEY_2026' })}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--gr-green, #c6ff3d)',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    textDecoration: 'underline',
                    padding: 0
                  }}
                >
                  Use Dev Key
                </button>
              </div>
              <div className="auth-input-container">
                <input
                  type="text"
                  className="auth-input"
                  placeholder="Enter scout authorization key (e.g. GRASSROOTS_SCOUT_KEY_2026)"
                  value={form.scoutSecret}
                  onChange={e => setForm({ ...form, scoutSecret: e.target.value })}
                  required
                />
                <Shield size={18} className="input-icon" />
              </div>
            </div>
          )}

          {/* Athlete Discipline & Bracket */}
          {form.role === 'ATHLETE' && (
            <div className="form-grid-2col">
              <div className="auth-field">
                <label className="auth-label">Sport Discipline</label>
                <div className="auth-input-container">
                  <select
                    className="auth-input auth-input-no-icon"
                    value={form.sport}
                    onChange={e => setForm({ ...form, sport: e.target.value })}
                    required
                    style={{ fontWeight: 700 }}
                  >
                    {sports.map(s => (
                      <option key={s.key} value={s.key}>{s.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="auth-field">
                <label className="auth-label">Age Bracket</label>
                <div className="auth-input-container">
                  <select
                    className="auth-input auth-input-no-icon"
                    value={form.ageGroup}
                    onChange={e => setForm({ ...form, ageGroup: e.target.value })}
                    required
                    style={{ fontWeight: 700 }}
                  >
                    <option value="U16">U16 (Under 16)</option>
                    <option value="U17">U17 (Under 17)</option>
                    <option value="U19">U19 (Under 19)</option>
                    <option value="U23">U23 (Under 23)</option>
                    <option value="SENIOR">Senior (Open Category)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Name and Email */}
          <div className="form-grid-2col">
            <div className="auth-field">
              <label className="auth-label">Full Name</label>
              <div className="auth-input-container">
                <input 
                  type="text"
                  className="auth-input"
                  placeholder="e.g. Keshav Garg"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  required
                />
                <User size={18} className="input-icon" />
              </div>
            </div>

            <div className="auth-field">
              <label className="auth-label">Email Address</label>
              <div className="auth-input-container">
                <input 
                  type="email"
                  className="auth-input"
                  placeholder="name@gmail.com"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  required
                />
                <Mail size={18} className="input-icon" />
              </div>
            </div>
          </div>

          {/* Location Fields (City & State) */}
          <div className="form-grid-2col">
            <div className="auth-field">
              <label className="auth-label">City (Optional)</label>
              <div className="auth-input-container">
                <input 
                  type="text"
                  className="auth-input"
                  placeholder="e.g. Chandigarh, Mumbai, etc."
                  value={form.city}
                  onChange={e => setForm({ ...form, city: e.target.value })}
                />
                <MapPin size={18} className="input-icon" />
              </div>
            </div>

            <div className="auth-field">
              <label className="auth-label">State / Region (Optional)</label>
              <div className="auth-input-container">
                <input 
                  type="text"
                  className="auth-input"
                  placeholder="e.g. Punjab, Maharashtra, etc."
                  value={form.state}
                  onChange={e => setForm({ ...form, state: e.target.value })}
                />
                <MapPin size={18} className="input-icon" />
              </div>
            </div>
          </div>

          {/* Password */}
          <div className="auth-field">
            <label className="auth-label">Password</label>
            <div className="auth-input-container">
              <input 
                type={showPassword ? "text" : "password"}
                className="auth-input"
                placeholder="Create a secure password (min. 6 characters)"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
                minLength={6}
              />
              <Lock size={18} className="input-icon" />
              <button 
                type="button" 
                className="toggle-password-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button 
            type="submit" 
            className="btn-authenticate"
            disabled={loading}
          >
            <span>{loading ? 'INITIALIZING IDENTITY...' : 'CREATE ACCOUNT & ENTER'}</span>
            <ArrowRight size={18} />
          </button>
        </form>

        <div className="auth-footer-prompt">
          <span>Already have an account?</span>
          <Link to="/login" className="auth-footer-link">Sign In Here</Link>
        </div>
      </div>
    </div>
  );
}
