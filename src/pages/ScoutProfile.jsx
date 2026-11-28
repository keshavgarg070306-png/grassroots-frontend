import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, ShieldCheck, Building, MapPin, Award, 
  Phone, Eye, EyeOff, Save, CheckCircle2, Bookmark, 
  Users, MessageSquare, Briefcase, RefreshCw, ChevronRight, Edit3
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ScoutLayout from '../components/ScoutLayout';
import { scoutService } from '../services/api';
import { Button, Badge, Input, Card } from '../components/ui';
import './ScoutProfile.css';

export default function ScoutProfile() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'edit'

  const [profile, setProfile] = useState(null);
  const [shortlistCount, setShortlistCount] = useState(0);
  const [shortlistPreview, setShortlistPreview] = useState([]);

  // Edit form state
  const [formData, setFormData] = useState({
    organization: '',
    specialization: 'Cricket',
    location: '',
    experience: '',
    bio: '',
    contactPhone: '',
    phonePublic: false
  });

  const fetchScoutProfile = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const { data } = await scoutService.getMyProfile();
      if (data) {
        setProfile(data);
        setFormData({
          organization: data.organization || '',
          specialization: data.specialization || 'Cricket',
          location: data.location || '',
          experience: data.experience || '',
          bio: data.bio || '',
          contactPhone: data.contactPhone || '',
          phonePublic: Boolean(data.phonePublic)
        });
      }
    } catch (err) {
      if (err.response?.status !== 404) {
        console.warn("Could not load scout profile:", err);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchShortlistStats = async () => {
    try {
      const { data } = await scoutService.getShortlist();
      const items = Array.isArray(data) ? data : (data?.content || []);
      setShortlistCount(items.length);
      setShortlistPreview(items.slice(0, 3));
    } catch (e) {
      console.warn("Could not load watchlist stats:", e);
    }
  };

  useEffect(() => {
    fetchScoutProfile();
    fetchShortlistStats();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const { data } = await scoutService.updateProfile(formData);
      setProfile(data);
      setSuccessMsg('Scout profile successfully updated.');
      setTimeout(() => setSuccessMsg(''), 3000);
      setActiveTab('overview');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to update scout profile.');
    } finally {
      setSaving(false);
    }
  };

  const displayName = profile?.name || user?.name || 'Scouting Officer';
  const displayUsername = profile?.username || user?.username || 'scout';

  return (
    <ScoutLayout>
      <div className="scout-profile-page">
        
        {/* Top Header Card / Hero */}
        <header className="scout-hero-card">
          <div className="scout-hero-main">
            <div className="scout-avatar-wrap">
              <div className="scout-avatar-box">
                {displayName.charAt(0).toUpperCase()}
              </div>
              <div className="scout-verified-badge" title="Verified Talent Scout">
                <ShieldCheck size={16} />
              </div>
            </div>

            <div className="scout-hero-details">
              <div className="scout-title-row">
                <h1 className="scout-hero-name">{displayName}</h1>
                <span className="scout-hero-handle">@{displayUsername}</span>
                <Badge variant="accent" size="sm">VERIFIED SCOUT</Badge>
              </div>

              <div className="scout-affil-row">
                {formData.organization ? (
                  <span className="scout-org-tag">
                    <Building size={14} />
                    <span>{formData.organization}</span>
                  </span>
                ) : (
                  <span className="scout-org-tag unset">Independent Talent Scout</span>
                )}

                {formData.location && (
                  <span className="scout-loc-tag">
                    <MapPin size={14} />
                    <span>{formData.location}</span>
                  </span>
                )}
              </div>
            </div>

            <div className="scout-hero-action">
              <Button
                variant={activeTab === 'edit' ? 'primary' : 'outline'}
                size="md"
                onClick={() => setActiveTab(activeTab === 'edit' ? 'overview' : 'edit')}
              >
                <Edit3 size={15} />
                <span>{activeTab === 'edit' ? 'View Profile' : 'Edit Profile'}</span>
              </Button>
            </div>
          </div>

          {/* Scout Metric Counters Ribbon */}
          <div className="scout-metrics-ribbon">
            <div className="scout-metric-cell">
              <span className="metric-num font-mono">{shortlistCount}</span>
              <span className="metric-lbl">Shortlisted Prospects</span>
            </div>
            <div className="scout-metric-divider" />
            <div className="scout-metric-cell">
              <span className="metric-num font-mono">{profile?.connectionsCount || 0}</span>
              <span className="metric-lbl">Verified Athletes</span>
            </div>
            <div className="scout-metric-divider" />
            <div className="scout-metric-cell">
              <span className="metric-num font-mono">{formData.experience || 'Active'}</span>
              <span className="metric-lbl">Experience</span>
            </div>
            <div className="scout-metric-divider" />
            <div className="scout-metric-cell">
              <span className="metric-num font-mono">{formData.specialization || 'Multi-Sport'}</span>
              <span className="metric-lbl">Primary Focus</span>
            </div>
          </div>
        </header>

        {/* Success / Error Alerts */}
        {successMsg && (
          <div className="scout-alert success">
            <CheckCircle2 size={18} />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="scout-alert error">
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="scout-tabs-bar" role="tablist">
          <button
            type="button"
            className={`scout-tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
            role="tab"
            aria-selected={activeTab === 'overview'}
          >
            Scout Overview
          </button>
          <button
            type="button"
            className={`scout-tab-btn ${activeTab === 'edit' ? 'active' : ''}`}
            onClick={() => setActiveTab('edit')}
            role="tab"
            aria-selected={activeTab === 'edit'}
          >
            Edit Credentials & Details
          </button>
        </div>

        {/* Loading Indicator */}
        {loading ? (
          <div className="scout-loading-state">
            <RefreshCw size={32} className="spin text-accent" />
            <p>Loading scout portfolio details…</p>
          </div>
        ) : activeTab === 'overview' ? (
          /* ========================================================
             TAB 1: SCOUT OVERVIEW (PUBLIC CREDENTIALS & WATCHLIST)
          ======================================================== */
          <div className="scout-overview-grid">
            
            {/* Left Column: Credentials & Philosophy */}
            <div className="overview-main-col">
              
              {/* Credentials Card */}
              <div className="scout-card">
                <div className="scout-card-header">
                  <Briefcase size={18} className="text-accent" />
                  <h3>Scouting Credentials & Focus</h3>
                </div>

                <div className="credentials-list">
                  <div className="credential-item">
                    <span className="cred-label">Organization / Club</span>
                    <span className="cred-val">{formData.organization || 'Independent Talent Scout'}</span>
                  </div>

                  <div className="credential-item">
                    <span className="cred-label">Specialization</span>
                    <span className="cred-val highlight-volt">{formData.specialization || 'Grassroots Athlete Identification'}</span>
                  </div>

                  <div className="credential-item">
                    <span className="cred-label">Scouting Territory</span>
                    <span className="cred-val">{formData.location || 'India Domestic Circuit'}</span>
                  </div>

                  <div className="credential-item">
                    <span className="cred-label">Years of Experience</span>
                    <span className="cred-val font-mono">{formData.experience || 'Certified Scout'}</span>
                  </div>

                  <div className="credential-item">
                    <span className="cred-label">Contact Phone</span>
                    <div className="cred-phone-val">
                      {formData.contactPhone ? (
                        <>
                          <Phone size={14} />
                          <span className="font-mono">{formData.contactPhone}</span>
                          <span className={`phone-status-tag ${formData.phonePublic ? 'public' : 'private'}`}>
                            {formData.phonePublic ? 'Public to Network' : 'Private'}
                          </span>
                        </>
                      ) : (
                        <span className="unset-text">No phone specified</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Recruitment Philosophy Card */}
              <div className="scout-card">
                <div className="scout-card-header">
                  <Award size={18} className="text-accent" />
                  <h3>Recruitment Philosophy & Bio</h3>
                </div>

                <div className="scout-bio-body">
                  {formData.bio ? (
                    <p className="scout-bio-text">{formData.bio}</p>
                  ) : (
                    <div className="scout-bio-empty">
                      <p>No scouting philosophy added yet. Add your recruitment criteria, trial expectations, and scouting bio so emerging athletes understand what you look for.</p>
                      <Button variant="outline" size="sm" onClick={() => setActiveTab('edit')}>
                        <Edit3 size={14} />
                        <span>Add Bio & Philosophy</span>
                      </Button>
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* Right Column: Watchlist & Quick Actions */}
            <div className="overview-side-col">
              
              <div className="scout-card">
                <div className="scout-card-header">
                  <Bookmark size={18} className="text-accent" />
                  <h3>Active Watchlist</h3>
                  <span className="side-card-counter font-mono">{shortlistCount}</span>
                </div>

                {shortlistPreview.length === 0 ? (
                  <div className="watchlist-empty-state">
                    <p>No prospects saved to your watchlist yet.</p>
                    <Button variant="primary" size="sm" onClick={() => navigate('/scout/dashboard')}>
                      <span>Discover Talent</span>
                    </Button>
                  </div>
                ) : (
                  <div className="watchlist-preview-list">
                    {shortlistPreview.map((item) => (
                      <div 
                        key={item.id} 
                        className="watchlist-preview-item"
                        onClick={() => navigate(`/scout/athlete/${item.athleteId || item.id}`)}
                      >
                        <div className="watchlist-preview-avatar">
                          {item.athleteName ? item.athleteName.charAt(0) : 'A'}
                        </div>
                        <div className="watchlist-preview-details">
                          <span className="preview-name">{item.athleteName || 'Athlete'}</span>
                          <span className="preview-sport">{item.sport || 'Cricket'} • {item.city || 'India'}</span>
                        </div>
                        <ChevronRight size={16} className="text-muted" />
                      </div>
                    ))}

                    <button 
                      type="button" 
                      className="view-full-watchlist-btn"
                      onClick={() => navigate('/scout/prospects')}
                    >
                      <span>Manage All {shortlistCount} Prospects</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                )}
              </div>

              {/* Quick Combine Trial Info Card */}
              <div className="scout-card info-card">
                <h4 className="info-card-title">Talent Recruitment Trials</h4>
                <p className="info-card-desc">
                  You can invite any verified athlete to an official academy recruitment trial directly from their performance reels or profile.
                </p>
                <Button variant="outline" size="sm" onClick={() => navigate('/scout/feed')}>
                  <span>Browse Talent Feed</span>
                </Button>
              </div>

            </div>

          </div>
        ) : (
          /* ========================================================
             TAB 2: EDIT SCOUT PROFILE FORM
          ======================================================== */
          <div className="scout-edit-container">
            <form onSubmit={handleSaveProfile} className="scout-edit-form">
              <div className="form-section-title">
                <h3>Professional Scouting Credentials</h3>
                <p>Provide your official scouting organization, specialization, and recruitment background.</p>
              </div>

              <div className="form-grid-2">
                <Input
                  label="Scouting Organization / Club / Academy"
                  placeholder="e.g. Mumbai Indians Academy, Reliance Foundation, TFA"
                  value={formData.organization}
                  onChange={e => setFormData({ ...formData, organization: e.target.value })}
                />

                <Input
                  label="Specialization / Focus Sport"
                  placeholder="e.g. Cricket Fast Bowling, Football Strikers, Basketball"
                  value={formData.specialization}
                  onChange={e => setFormData({ ...formData, specialization: e.target.value })}
                  required
                />
              </div>

              <div className="form-grid-2">
                <Input
                  label="Primary Scouting Base / Territory"
                  placeholder="e.g. Chandigarh, Punjab (North Zone)"
                  value={formData.location}
                  onChange={e => setFormData({ ...formData, location: e.target.value })}
                />

                <Input
                  label="Scouting Experience / Accreditation"
                  placeholder="e.g. 8+ Years in BCCI Domestic Talent Scouting"
                  value={formData.experience}
                  onChange={e => setFormData({ ...formData, experience: e.target.value })}
                />
              </div>

              <div className="form-grid-2">
                <Input
                  label="Contact Phone Number"
                  placeholder="e.g. +91 98765 43210"
                  value={formData.contactPhone}
                  onChange={e => setFormData({ ...formData, contactPhone: e.target.value })}
                />

                <div className="checkbox-field-wrap">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={formData.phonePublic}
                      onChange={e => setFormData({ ...formData, phonePublic: e.target.checked })}
                    />
                    <span>Make phone number visible to connected athletes</span>
                  </label>
                  <span className="checkbox-hint">If unchecked, phone is kept private and communication is direct message only.</span>
                </div>
              </div>

              <div className="form-field-stack">
                <label className="form-label">Recruitment Philosophy & Bio</label>
                <textarea
                  className="form-textarea"
                  rows={5}
                  placeholder="Describe your scouting criteria, what you look for in grassroots talent (athleticism, technique, match temperament), and past players identified."
                  value={formData.bio}
                  onChange={e => setFormData({ ...formData, bio: e.target.value })}
                />
              </div>

              <div className="form-submit-row">
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={() => setActiveTab('overview')}
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={saving}
                >
                  <Save size={16} />
                  <span>{saving ? 'Saving Profile...' : 'Save Scout Profile'}</span>
                </Button>
              </div>
            </form>
          </div>
        )}

      </div>
    </ScoutLayout>
  );
}
