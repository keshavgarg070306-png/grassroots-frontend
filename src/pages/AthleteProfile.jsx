import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Save, Video, MapPin, Trophy, Play, 
  UploadCloud, AlertCircle, Trash2, Heart, Download, 
  User, CheckCircle2, Eye, MessageSquare, Share2, Plus, Sparkles, Film, ShieldCheck
} from 'lucide-react';
import AthleteLayout from '../components/AthleteLayout';
import { athleteService, uploadService, reelService, scoutService } from '../services/api';
import VideoPlayer from '../components/VideoPlayer';
import { Button, Badge, Card, Input, Select } from '../components/ui';
import './AthleteProfile.css';

const SPORT_OPTIONS = [
  { value: 'Cricket', label: 'Cricket' },
  { value: 'Football', label: 'Football' },
  { value: 'Basketball', label: 'Basketball' },
  { value: 'Badminton', label: 'Badminton' },
  { value: 'Athletics', label: 'Athletics' },
  { value: 'Tennis', label: 'Tennis' },
  { value: 'Kabaddi', label: 'Kabaddi' },
  { value: 'Hockey', label: 'Hockey' }
];

const AGE_GROUP_OPTIONS = [
  { value: 'U14', label: 'Under 14 (U14)' },
  { value: 'U16', label: 'Under 16 (U16)' },
  { value: 'U17', label: 'Under 17 (U17)' },
  { value: 'U19', label: 'Under 19 (U19)' },
  { value: 'U23', label: 'Under 23 (U23)' },
  { value: 'SENIOR', label: 'Senior Category' }
];

export default function AthleteProfile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('reels'); // 'reels' | 'editor' | 'scouts'

  // Edit form state
  const [formData, setFormData] = useState({
    name: '',
    sport: 'Cricket',
    ageGroup: 'U19',
    position: '',
    city: '',
    state: '',
    bio: '',
    videoUrl: '',
    photoUrl: ''
  });

  // Media list & upload state
  const [myReels, setMyReels] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadDesc, setUploadDesc] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadState, setUploadState] = useState('IDLE');
  const [uploadError, setUploadError] = useState(null);
  
  // Photo upload
  const [photoUploading, setPhotoUploading] = useState(false);

  // Scouts who shortlisted this athlete
  const [shortlistedScouts, setShortlistedScouts] = useState([]);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const fetchProfileAndData = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await athleteService.getProfile();
      if (data) {
        setProfile(data);
        setFormData({
          name: data.name || '',
          sport: data.sport || 'Cricket',
          ageGroup: data.ageGroup || 'U19',
          position: data.position || '',
          city: data.city || '',
          state: data.state || '',
          bio: data.bio || '',
          videoUrl: data.videoUrl || '',
          photoUrl: data.photoUrl || ''
        });
        
        await fetchOwnReels(data.id);
      }
    } catch (err) {
      if (err.response?.status !== 404) {
        setError('Unable to load athlete profile. Please try refreshing.');
      } else {
        setProfile(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchOwnReels = async (athleteId) => {
    try {
      if (athleteId) {
        const { data } = await reelService.getAthletePosts(athleteId);
        const reelItems = Array.isArray(data) ? data : (data?.content || []);
        setMyReels(reelItems);
      } else {
        const { data } = await reelService.getReels();
        const reelItems = Array.isArray(data) ? data : (data?.content || []);
        setMyReels(reelItems);
      }
    } catch (e) {
      console.warn("Could not load reels:", e);
    }
  };

  const fetchScouts = async () => {
    try {
      const { data } = await scoutService.getScoutsWhoShortlisted();
      setShortlistedScouts(data || []);
    } catch (e) {
      console.warn("Could not load shortlisted scouts:", e);
    }
  };

  useEffect(() => {
    fetchProfileAndData();
    fetchScouts();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const { data } = await athleteService.updateProfile(formData);
      setProfile(data);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || 'Failed to save athlete profile.';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPhotoUploading(true);
    try {
      const { data } = await uploadService.uploadPhoto(file);
      const newUrl = data.url;
      setFormData(prev => ({ ...prev, photoUrl: newUrl }));
      await athleteService.updateProfile({ ...formData, photoUrl: newUrl });
      if (profile) setProfile(prev => ({ ...prev, photoUrl: newUrl }));
    } catch (err) {
      alert("Photo upload failed: " + (err.response?.data?.error || err.message));
    } finally {
      setPhotoUploading(false);
    }
  };

  const handleVideoUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile) return;

    setUploadState('UPLOADING');
    setUploadProgress(0);
    setUploadError(null);

    try {
      await uploadService.uploadVideo(uploadFile, uploadDesc, (progress) => {
        setUploadProgress(progress);
      });

      setUploadState('SUCCESS');
      setUploadFile(null);
      setUploadDesc('');
      setShowUploadForm(false);
      
      if (profile?.id) {
        await fetchOwnReels(profile.id);
      } else {
        await fetchProfileAndData();
      }

      setTimeout(() => {
        setUploadState('IDLE');
      }, 2500);

    } catch (err) {
      console.error("Upload error:", err);
      setUploadError(err.response?.data?.error || err.message || 'Video upload failed.');
      setUploadState('ERROR');
    }
  };

  const handleDeleteReel = async (reelId) => {
    if (!window.confirm("Are you sure you want to delete this performance reel?")) return;
    try {
      await reelService.deleteReel(reelId);
      setMyReels(prev => prev.filter(r => r.id !== reelId));
    } catch (err) {
      alert("Failed to delete reel: " + (err.response?.data?.message || err.message));
    }
  };

  const handleExportPdf = async () => {
    if (!profile?.id) return;
    try {
      setDownloadingPdf(true);
      const response = await athleteService.exportProfile(profile.id);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = `Athlete_Portfolio_${formData.name.replace(/\s+/g, '_') || 'Profile'}.pdf`;
      link.click();
      link.remove();
    } catch (err) {
      alert("Failed to export PDF: " + (err.response?.data?.message || err.message));
    } finally {
      setDownloadingPdf(false);
    }
  };

  const displayLocation = [formData.city, formData.state].filter(Boolean).join(', ') || 'Location not specified';

  return (
    <AthleteLayout>
      <div className="athlete-profile-container">
        
        {/* ========================================================
            ATHLETE PORTFOLIO HERO
        ======================================================== */}
        <div className="athlete-hero-card">
          <div className="athlete-hero-inner">
            <div className="athlete-hero-left">
              {/* Avatar with Upload */}
              <label className="athlete-avatar-wrapper" htmlFor="avatarUpload">
                <input 
                  id="avatarUpload" 
                  type="file" 
                  accept="image/*" 
                  onChange={handlePhotoUpload} 
                  style={{ display: 'none' }} 
                />
                {formData.photoUrl ? (
                  <img src={formData.photoUrl} alt="Athlete" className="athlete-avatar-img" />
                ) : (
                  <div className="athlete-avatar-placeholder">
                    {formData.name ? formData.name.charAt(0).toUpperCase() : <User size={40} />}
                  </div>
                )}
                <div className="athlete-avatar-upload-overlay">
                  <UploadCloud size={16} />
                  <span>{photoUploading ? 'Saving...' : 'Photo'}</span>
                </div>
              </label>

              {/* Bio & Details */}
              <div className="athlete-hero-info">
                <div className="athlete-badges-row">
                  <Badge variant="accent">{formData.sport || 'ATHLETE'}</Badge>
                  {formData.position && <Badge variant="secondary">{formData.position}</Badge>}
                  <Badge variant="outline">{formData.ageGroup || 'U19'}</Badge>
                </div>

                <h1 className="athlete-name-heading">{formData.name || profile?.name || 'Athlete Profile'}</h1>

                <div className="athlete-meta-row">
                  <div className="athlete-meta-item">
                    <MapPin size={15} />
                    <span>{displayLocation}</span>
                  </div>
                  <div className="athlete-meta-item">
                    <Trophy size={15} />
                    <span>Active Competitor</span>
                  </div>
                </div>

                {formData.bio && (
                  <p className="athlete-bio-snippet">{formData.bio}</p>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="athlete-hero-actions">
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleExportPdf}
                disabled={downloadingPdf || !profile?.id}
              >
                <Download size={15} />
                <span>{downloadingPdf ? 'Generating...' : 'Export PDF'}</span>
              </Button>
              <Button 
                variant="primary" 
                size="sm"
                onClick={() => {
                  setActiveTab('reels');
                  setShowUploadForm(true);
                }}
              >
                <Plus size={15} />
                <span>Upload Performance</span>
              </Button>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="athlete-stats-bar">
            <div className="athlete-stat-box">
              <span className="athlete-stat-value">{myReels.length}</span>
              <span className="athlete-stat-label">Showcase Reels</span>
            </div>
            <div className="athlete-stat-box">
              <span className="athlete-stat-value">{profile?.followersCount || 0}</span>
              <span className="athlete-stat-label">Followers</span>
            </div>
            <div className="athlete-stat-box">
              <span className="athlete-stat-value">{profile?.followingCount || 0}</span>
              <span className="athlete-stat-label">Following</span>
            </div>
            <div className="athlete-stat-box">
              <span className="athlete-stat-value">{shortlistedScouts.length}</span>
              <span className="athlete-stat-label">Scouts Watching</span>
            </div>
          </div>
        </div>

        {/* ========================================================
            NAVIGATION TABS
        ======================================================== */}
        <div className="profile-tabs-bar">
          <button 
            type="button" 
            className={`profile-tab-btn ${activeTab === 'reels' ? 'active' : ''}`}
            onClick={() => setActiveTab('reels')}
          >
            <Film size={18} />
            <span>Media Showcase ({myReels.length})</span>
          </button>
          <button 
            type="button" 
            className={`profile-tab-btn ${activeTab === 'editor' ? 'active' : ''}`}
            onClick={() => setActiveTab('editor')}
          >
            <User size={18} />
            <span>Profile Information</span>
          </button>
          <button 
            type="button" 
            className={`profile-tab-btn ${activeTab === 'scouts' ? 'active' : ''}`}
            onClick={() => setActiveTab('scouts')}
          >
            <ShieldCheck size={18} />
            <span>Scout Watchlist ({shortlistedScouts.length})</span>
          </button>
        </div>

        {/* Alerts */}
        {success && (
          <div className="profile-alert profile-alert-success">
            <CheckCircle2 size={18} />
            <span>Profile successfully updated!</span>
          </div>
        )}

        {error && (
          <div className="profile-alert profile-alert-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* ========================================================
            TAB 1: MEDIA SHOWCASE & REELS
        ======================================================== */}
        {activeTab === 'reels' && (
          <div className="tab-pane-content">
            {/* Upload Box (Toggleable) */}
            <div className="showcase-card">
              <div className="showcase-card-header">
                <div>
                  <h3 className="card-heading">
                    <Video size={20} />
                    <span>Upload Performance Video</span>
                  </h3>
                  <p className="card-subheading">Share match clips, drill highlights, or technique reels with scouts.</p>
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setShowUploadForm(!showUploadForm)}
                >
                  {showUploadForm ? 'Close Dropzone' : 'Open Dropzone'}
                </Button>
              </div>

              {showUploadForm && (
                <form onSubmit={handleVideoUpload} className="upload-form-wrapper">
                  <label className={`video-dropzone ${uploadFile ? 'has-file' : ''}`} htmlFor="reelFileInput">
                    <input 
                      id="reelFileInput"
                      type="file" 
                      accept="video/*" 
                      onChange={e => setUploadFile(e.target.files?.[0] || null)} 
                      style={{ display: 'none' }} 
                    />
                    <div className="dropzone-icon">
                      <UploadCloud size={32} />
                    </div>
                    <div>
                      <h4 className="dropzone-title">
                        {uploadFile ? uploadFile.name : 'Click to select or drag video here'}
                      </h4>
                      <p className="dropzone-hint">
                        MP4, MOV, WebM up to 100MB • Published to your profile and the Talent Feed
                      </p>
                    </div>
                  </label>

                  <Input 
                    placeholder="Enter video description, match context, or skills demonstrated..."
                    value={uploadDesc}
                    onChange={e => setUploadDesc(e.target.value)}
                  />

                  {uploadState === 'UPLOADING' && (
                    <div className="upload-progress-wrapper">
                      <div className="upload-progress-text">
                        <span>Uploading performance footage...</span>
                        <span className="font-mono">{uploadProgress}%</span>
                      </div>
                      <div className="upload-progress-bar">
                        <div className="upload-progress-fill" style={{ width: `${uploadProgress}%` }} />
                      </div>
                    </div>
                  )}

                  {uploadState === 'SUCCESS' && (
                    <div className="profile-alert profile-alert-success">
                      <CheckCircle2 size={16} />
                      <span>Performance video published successfully!</span>
                    </div>
                  )}

                  {uploadError && (
                    <div className="profile-alert profile-alert-error">
                      <AlertCircle size={16} />
                      <span>{uploadError}</span>
                    </div>
                  )}

                  <div className="upload-form-actions">
                    <Button 
                      type="submit" 
                      variant="primary" 
                      disabled={!uploadFile || uploadState === 'UPLOADING'}
                    >
                      <Video size={16} />
                      <span>{uploadState === 'UPLOADING' ? 'Uploading...' : 'Publish Performance Video'}</span>
                    </Button>
                  </div>
                </form>
              )}
            </div>

            {/* Published Media Grid */}
            <div className="showcase-card">
              <div className="showcase-card-header">
                <h3 className="card-heading">
                  <Film size={20} />
                  <span>Published Media ({myReels.length})</span>
                </h3>
              </div>

              {myReels.length === 0 ? (
                <div className="empty-state-card">
                  <Video size={48} className="empty-state-icon" />
                  <h4>No performance media uploaded yet</h4>
                  <p>Upload your first match clip or training session above to get noticed by talent scouts.</p>
                  <Button variant="primary" size="sm" onClick={() => setShowUploadForm(true)}>
                    <Plus size={16} />
                    <span>Upload Performance Video</span>
                  </Button>
                </div>
              ) : (
                <div className="reels-media-grid">
                  {myReels.map((reel) => (
                    <div key={reel.id} className="reel-media-card">
                      <div 
                        className="reel-thumbnail-box"
                        onClick={() => setSelectedVideo({ url: reel.videoUrl, title: reel.description, athleteName: formData.name })}
                      >
                        <video src={reel.videoUrl} preload="metadata" muted />
                        <div className="reel-play-overlay">
                          <div className="play-button-icon">
                            <Play size={20} />
                          </div>
                        </div>
                      </div>

                      <div className="reel-card-footer">
                        <p className="reel-caption">{reel.description || 'Performance highlight'}</p>
                        
                        <div className="reel-stats-row">
                          <div className="reel-stat-chip">
                            <Heart size={14} />
                            <span className="font-mono">{reel.likeCount || 0}</span>
                          </div>
                          <div className="reel-stat-chip">
                            <MessageSquare size={14} />
                            <span className="font-mono">{reel.commentsCount || 0}</span>
                          </div>

                          <div className="reel-card-actions">
                            <button 
                              type="button" 
                              className="reel-action-btn delete-btn"
                              title="Delete reel"
                              onClick={() => handleDeleteReel(reel.id)}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 2: EDIT PROFILE
        ======================================================== */}
        {activeTab === 'editor' && (
          <div className="showcase-card">
            <div className="showcase-card-header">
              <h3 className="card-heading">
                <User size={20} />
                <span>Profile & Sporting Information</span>
              </h3>
              <p className="card-subheading">Update your athlete profile details visible to coaches, scouts, and teammates.</p>
            </div>

            <form onSubmit={handleSave} className="profile-form-grid">
              <div className="form-grid-2">
                <Input 
                  label="Full Name"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter full name"
                  required
                />

                <Select 
                  label="Primary Sport"
                  value={formData.sport}
                  onChange={e => setFormData({ ...formData, sport: e.target.value })}
                  options={SPORT_OPTIONS}
                  required
                />

                <Input 
                  label="Playing Position / Specialization"
                  value={formData.position}
                  onChange={e => setFormData({ ...formData, position: e.target.value })}
                  placeholder="e.g. Opening Batsman, Striker, Point Guard"
                />

                <Select 
                  label="Age Category"
                  value={formData.ageGroup}
                  onChange={e => setFormData({ ...formData, ageGroup: e.target.value })}
                  options={AGE_GROUP_OPTIONS}
                  required
                />

                <Input 
                  label="City"
                  value={formData.city}
                  onChange={e => setFormData({ ...formData, city: e.target.value })}
                  placeholder="e.g. Chandigarh, Mumbai, London"
                />

                <Input 
                  label="State / Province"
                  value={formData.state}
                  onChange={e => setFormData({ ...formData, state: e.target.value })}
                  placeholder="e.g. Punjab, Maharashtra"
                />
              </div>

              <div className="form-field-full">
                <Input 
                  label="Highlights Video Link (Optional External URL)"
                  type="url"
                  value={formData.videoUrl}
                  onChange={e => setFormData({ ...formData, videoUrl: e.target.value })}
                  placeholder="https://youtu.be/... or https://res.cloudinary.com/..."
                />
              </div>

              <div className="form-field-full">
                <label className="form-label">Athlete Bio & Sporting Achievements</label>
                <textarea 
                  className="form-textarea"
                  rows={4}
                  value={formData.bio}
                  onChange={e => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Describe your sporting background, tournaments played, team accomplishments, playing style, and academy training..."
                />
              </div>

              <div className="form-actions-bar">
                <Button 
                  type="submit" 
                  variant="primary" 
                  disabled={saving}
                >
                  <Save size={16} />
                  <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================
            TAB 3: SCOUT WATCHLIST
        ======================================================== */}
        {activeTab === 'scouts' && (
          <div className="showcase-card">
            <div className="showcase-card-header">
              <h3 className="card-heading">
                <ShieldCheck size={20} />
                <span>Scouts Watching Your Profile ({shortlistedScouts.length})</span>
              </h3>
              <p className="card-subheading">Scouts from clubs, academies, and federations who have saved you to their watchlist.</p>
            </div>

            {shortlistedScouts.length === 0 ? (
              <div className="empty-state-card">
                <ShieldCheck size={48} className="empty-state-icon" />
                <h4>No scouts tracking your profile yet</h4>
                <p>Upload quality performance videos to the Talent Feed to increase discovery by professional scouts.</p>
                <Button variant="primary" size="sm" onClick={() => setActiveTab('reels')}>
                  <Film size={16} />
                  <span>Publish Performance Video</span>
                </Button>
              </div>
            ) : (
              <div className="scouts-watchlist-grid">
                {shortlistedScouts.map((scout, idx) => (
                  <div key={idx} className="scout-card-item">
                    <div className="scout-avatar">
                      {scout.name ? scout.name.charAt(0).toUpperCase() : 'S'}
                    </div>
                    <div className="scout-info">
                      <h4 className="scout-name">{scout.name}</h4>
                      <p className="scout-org">{scout.organization || 'Talent Scout'}</p>
                      {scout.city && <p className="scout-loc">{scout.city}{scout.state ? `, ${scout.state}` : ''}</p>}
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => navigate('/messages')}
                    >
                      <MessageSquare size={14} />
                      <span>Message</span>
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>

      {/* Video Modal Player */}
      <VideoPlayer 
        video={selectedVideo} 
        onClose={() => setSelectedVideo(null)} 
      />
    </AthleteLayout>
  );
}
