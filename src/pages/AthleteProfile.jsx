import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Save, Video, MapPin, Trophy, Info, 
  Play, Globe, ShieldCheck, ChevronRight, Zap,
  Activity, Target, Timer
} from 'lucide-react';
import AthleteLayout from '../components/AthleteLayout';
import api from '../api/axios';
import { SPORTS_CONFIG } from '../config/SportsConfig';
import VideoPlayer from '../components/VideoPlayer';
import './AthleteProfile.css';

export default function AthleteProfile() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    sport: '',
    ageGroup: 'UNDER_19',
    city: '',
    state: '',
    bio: '',
    videoUrl: ''
  });

  // Dynamic config based on selected sport
  const sportConfig = SPORTS_CONFIG[formData.sport] || SPORTS_CONFIG.General;

  useEffect(() => {
    async function fetchProfile() {
      try {
        setLoading(true);
        const { data } = await api.get('/api/athletes/me');
        if (data) {
          setFormData({
            name: data.name || '',
            sport: data.sport || '',
            ageGroup: data.ageGroup || 'UNDER_19',
            city: data.city || '',
            state: data.state || '',
            bio: data.bio || '',
            videoUrl: data.videoUrl || ''
          });
        }
      } catch (err) {
        if (err.response?.status !== 404) setError('Database sync error.');
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/api/athletes/profile', formData);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError('Upload failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AthleteLayout>
      <div className="os-showcase" style={{ '--sport-color': sportConfig.primaryColor }}>
        <header className="os-view-header">
          <div className="header-status">
            <div className="status-dot pulsing" style={{ background: 'var(--sport-color)', boxShadow: '0 0 10px var(--sport-color)' }} />
            <span>DISCIPLINE: {formData.sport?.toUpperCase() || 'INITIALIZING'}</span>
          </div>
          <h2>MY SHOWCASE DOSSIER</h2>
        </header>

        <div className="showcase-layout">
          {/* --- Form --- */}
          <div className="os-card editor-card">
            <h3 className="card-title" style={{ color: 'var(--sport-color)' }}><Info size={16} /> Technical Parameters</h3>
            <form className="os-form" onSubmit={handleSave}>
              <div className="form-grid-2">
                <div className="os-input-group">
                  <label className="os-label">Athlete Identity</label>
                  <input className="os-input" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
                </div>
                <div className="os-input-group">
                  <label className="os-label">Discipline Selection</label>
                  <select className="os-select" value={formData.sport} onChange={e => setFormData({...formData, sport: e.target.value})} required>
                    <option value="">SELECT SPORT</option>
                    {Object.keys(SPORTS_CONFIG).filter(k => k !== 'General').map(s => (
                      <option key={s} value={s}>{s.toUpperCase()}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="os-input-group">
                  <label className="os-label">Age Bracket</label>
                  <select className="os-select" value={formData.ageGroup} onChange={e => setFormData({...formData, ageGroup: e.target.value})}>
                    <option value="UNDER_16">U16</option>
                    <option value="UNDER_19">U19</option>
                    <option value="UNDER_23">U23</option>
                    <option value="SENIOR">SENIOR</option>
                  </select>
                </div>
                <div className="os-dual-input">
                  <input className="os-input" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} placeholder="CITY" />
                  <input className="os-input" value={formData.state} onChange={e => setFormData({...formData, state: e.target.value})} placeholder="STATE" />
                </div>
              </div>

              <div className="os-input-group">
                <label className="os-label">Biography / Career Summary</label>
                <textarea className="os-textarea" value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} />
              </div>

              <div className="os-input-group">
                <label className="os-label">Scout Reel URL</label>
                <div className="os-icon-input">
                  <Video size={18} />
                  <input className="os-input" value={formData.videoUrl} onChange={e => setFormData({...formData, videoUrl: e.target.value})} />
                </div>
              </div>

              <button type="submit" className="os-btn-primary" style={{ background: 'var(--sport-color)' }}>
                {saving ? 'UPLOADING...' : 'DEPLOY DOSSIER'}
              </button>
            </form>
          </div>

          {/* --- Dynamic Preview --- */}
          <div className="preview-panel">
            <h3 className="card-title"><Globe size={16} /> {sportConfig.previewTitle}</h3>
            <div className="os-card live-preview-card" style={{ borderColor: 'var(--sport-color)' }}>
              <div className="preview-scanline" style={{ background: `linear-gradient(to bottom, transparent, ${sportConfig.primaryColor}22, transparent)` }} />
              
              <div className="preview-header">
                <div className="preview-avatar" style={{ background: `${sportConfig.primaryColor}22`, color: 'var(--sport-color)' }}>
                  {formData.name?.charAt(0) || '?'}
                </div>
                <div className="preview-identity">
                  <span className="os-tag" style={{ background: 'var(--sport-color)', color: '#000' }}>{formData.sport || 'TALENT'}</span>
                  <h4>{formData.name || 'ANONYMOUS'}</h4>
                  <p>{formData.city || 'LOCATION PENDING'}</p>
                </div>
              </div>

              <div className="preview-metrics">
                {sportConfig.metrics.map(m => (
                  <div key={m} className="metric-box">
                    <span className="m-label">{m}</span>
                    <span className="m-value">--</span>
                  </div>
                ))}
              </div>

              <div className="preview-footer">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--sport-color)' }}>
                  <ShieldCheck size={14} /> <span>VERIFIED PROSPECT</span>
                </div>
                <ChevronRight size={16} />
              </div>

              {/* Video Preview HUD */}
              <div className="os-card" style={{ marginTop: '2rem', padding: '1rem' }}>
                <h3 className="card-title" style={{ padding: '1rem 1rem 0' }}>REEL_PREVIEW_HUD</h3>
                <VideoPlayer url={formData.videoUrl} athleteName={formData.name} />
              </div>
            </div>

            <div className="os-card preview-tip">
               <Zap size={16} style={{ color: 'var(--sport-color)' }} />
               <p>Profiles for <strong>{formData.sport || 'Athletes'}</strong> receive higher engagement when video data is attached.</p>
            </div>
          </div>
        </div>
      </div>
    </AthleteLayout>
  );
}
