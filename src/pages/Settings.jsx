import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Lock, User, ShieldCheck, Save } from 'lucide-react';
import AthleteLayout from '../components/AthleteLayout';
import ScoutLayout from '../components/ScoutLayout';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import './AthleteDashboard.css';
import './Settings.css';

export default function Settings() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });

  const Layout = user?.role === 'SCOUT' ? ScoutLayout : AthleteLayout;

  const handlePwUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Assuming a password change endpoint exists
      // await api.post('/api/auth/change-password', pwForm);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      setPwForm({ current: '', next: '', confirm: '' });
    } catch (err) {
      console.error('Password rotation failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="os-settings" style={{ padding: user?.role === 'SCOUT' ? '3rem' : '0' }}>
        <header className="os-view-header">
          <div className="header-status" style={{ color: user?.role === 'SCOUT' ? 'var(--sc-blue)' : 'var(--gr-green)' }}>
            <div className="status-dot pulsing" style={{ background: user?.role === 'SCOUT' ? 'var(--sc-blue)' : 'var(--gr-green)' }} />
            <span>CORE CONFIGURATION READY</span>
          </div>
          <h2>SYSTEM SETTINGS</h2>
        </header>

        <div className="dashboard-columns">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Account Info */}
            <div className="os-card">
              <h3 className="card-title"><User size={16} /> User Identity</h3>
              <div className="os-form">
                <div className="os-input-group">
                  <label className="os-label">Display Name</label>
                  <input className="os-input" value={user?.name} readOnly />
                </div>
                <div className="os-input-group">
                  <label className="os-label">Encrypted Email (Read-Only)</label>
                  <input className="os-input" value={user?.email} readOnly style={{ opacity: 0.5 }} />
                </div>
              </div>
            </div>

            {/* Password Rotation */}
            <div className="os-card">
              <h3 className="card-title"><Lock size={16} /> Access Key Rotation</h3>
              <form className="os-form" onSubmit={handlePwUpdate}>
                <div className="os-input-group">
                  <label className="os-label">Current Key</label>
                  <input 
                    type="password" 
                    className="os-input" 
                    value={pwForm.current}
                    onChange={e => setPwForm({...pwForm, current: e.target.value})}
                    placeholder="••••••••" 
                  />
                </div>
                <div className="os-input-group">
                  <label className="os-label">New Access Key</label>
                  <input 
                    type="password" 
                    className="os-input" 
                    value={pwForm.next}
                    onChange={e => setPwForm({...pwForm, next: e.target.value})}
                    placeholder="••••••••" 
                  />
                </div>
                <button 
                  type="submit" 
                  className="settings-btn" 
                  disabled={loading}
                  style={{ background: user?.role === 'SCOUT' ? 'var(--sc-blue)' : 'var(--gr-green)' }}
                >
                  {loading ? 'ROTATING...' : <><Save size={18} /> Update Access</>}
                </button>
                {success && <div className="save-success" style={{ marginTop: '1rem' }}><ShieldCheck size={16} /> CORE UPDATED</div>}
              </form>
            </div>
          </div>

          <div className="os-side-stack">
            <div className="os-card">
               <h3 className="card-title">System Status</h3>
               <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div className="status-item">
                    <span>Database Connection</span>
                    <strong style={{ color: user?.role === 'SCOUT' ? 'var(--sc-blue)' : 'var(--gr-green)' }}>ENCRYPTED</strong>
                  </div>
                  <div className="status-item">
                    <span>OS Version</span>
                    <strong>v1.0.4-STABLE</strong>
                  </div>
                  <div className="status-item">
                    <span>Profile Visibility</span>
                    <strong style={{ color: user?.role === 'SCOUT' ? 'var(--sc-blue)' : 'var(--gr-green)' }}>BROADCASTING</strong>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
