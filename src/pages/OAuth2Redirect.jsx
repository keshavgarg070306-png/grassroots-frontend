import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { AlertCircle, Loader } from 'lucide-react';

export default function OAuth2Redirect() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [error, setError] = useState(null);

  useEffect(() => {
    const code = searchParams.get('code');
    const err = searchParams.get('error');

    if (err) {
      setError(`Google Authentication failed: ${err}`);
      return;
    }

    if (!code) {
      setError('No authorization exchange code received from identity provider.');
      return;
    }

    const exchangeCode = async () => {
      try {
        const { data } = await api.post('/api/auth/oauth2/exchange', { code });
        const role = data.role?.toUpperCase();
        login({ ...data, role });

        if (role === 'ATHLETE') navigate('/athlete/dashboard');
        else if (role === 'SCOUT') navigate('/scout/dashboard');
        else navigate('/feed');
      } catch (e) {
        console.error('OAuth exchange error:', e);
        const msg = e.response?.data?.message || e.response?.data?.error || 'Failed to exchange authorization code for session.';
        setError(msg);
      }
    };

    exchangeCode();
  }, [searchParams, navigate, login]);

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--gr-bg, #07070a)',
      color: '#fff',
      fontFamily: 'Outfit, sans-serif',
      padding: '2rem'
    }}>
      {error ? (
        <div style={{
          background: 'rgba(239, 68, 68, 0.12)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          color: '#ef4444',
          padding: '1.5rem',
          borderRadius: '16px',
          maxWidth: '480px',
          textAlign: 'center'
        }}>
          <AlertCircle size={32} style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ marginBottom: '0.5rem' }}>Authentication Error</h3>
          <p style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>{error}</p>
          <button
            onClick={() => navigate('/login')}
            style={{
              padding: '0.65rem 1.5rem',
              borderRadius: '8px',
              background: '#ef4444',
              color: '#fff',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 600
            }}
          >
            Back to Login
          </button>
        </div>
      ) : (
        <div style={{ textAlign: 'center' }}>
          <Loader size={36} className="animate-spin" style={{ margin: '0 auto 1rem', color: '#00ff88' }} />
          <h2>Authenticating with Google...</h2>
          <p style={{ color: '#888', marginTop: '0.5rem', fontSize: '0.9rem' }}>Exchanging security credentials with Grassroots Radar network</p>
        </div>
      )}
    </div>
  );
}
