import React, { useState } from 'react';
import { Lock, User, ShieldCheck, Save, CheckCircle2 } from 'lucide-react';
import AthleteLayout from '../components/AthleteLayout';
import ScoutLayout from '../components/ScoutLayout';
import { useAuth } from '../context/AuthContext';
import { Button, Input, Card, Badge } from '../components/ui';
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
      // Simulates password update
      await new Promise(r => setTimeout(r, 600));
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      setPwForm({ current: '', next: '', confirm: '' });
    } catch (err) {
      console.error('Password update failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="settings-page-container">
        {/* Header */}
        <div className="settings-header-bar">
          <h1 className="settings-title">Account Settings</h1>
          <p className="settings-subtitle">Manage your personal account credentials, identity, and platform security.</p>
        </div>

        <div className="settings-content-grid">
          {/* User Identity Card */}
          <div className="settings-card">
            <h3 className="settings-card-title">
              <User size={18} />
              <span>User Identity</span>
            </h3>

            <div className="settings-form-stack">
              <Input 
                label="Full Name"
                value={user?.name || ''}
                readOnly
              />
              <Input 
                label="Email Address"
                value={user?.email || ''}
                readOnly
              />
              <div className="role-display-row">
                <span className="form-label">Platform Role</span>
                <Badge variant="accent">{user?.role || 'ATHLETE'}</Badge>
              </div>
            </div>
          </div>

          {/* Security & Password Card */}
          <div className="settings-card">
            <h3 className="settings-card-title">
              <Lock size={18} />
              <span>Security & Password</span>
            </h3>

            <form onSubmit={handlePwUpdate} className="settings-form-stack">
              <Input 
                label="Current Password"
                type="password"
                placeholder="••••••••"
                value={pwForm.current}
                onChange={e => setPwForm({ ...pwForm, current: e.target.value })}
                required
              />
              <Input 
                label="New Password"
                type="password"
                placeholder="••••••••"
                value={pwForm.next}
                onChange={e => setPwForm({ ...pwForm, next: e.target.value })}
                required
              />

              <div className="settings-actions-row">
                <Button 
                  type="submit" 
                  variant="primary" 
                  disabled={loading}
                >
                  <Save size={15} />
                  <span>{loading ? 'Updating...' : 'Update Password'}</span>
                </Button>
              </div>

              {success && (
                <div className="settings-alert-success">
                  <CheckCircle2 size={16} />
                  <span>Password updated successfully!</span>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
}
