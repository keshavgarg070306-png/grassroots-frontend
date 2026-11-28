import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Eye, Video, Award, Play, MapPin, 
  ChevronRight, AlertCircle, RefreshCw, Plus, Film,
  MessageSquare, Compass, ShieldCheck
} from 'lucide-react';
import AthleteLayout, { formatDisplayName } from '../components/AthleteLayout';
import { athleteService, reelService, scoutService } from '../services/api';
import VideoPlayer from '../components/VideoPlayer';
import { Button, Badge, Card } from '../components/ui';
import './AthleteDashboard.css';

export default function AthleteDashboard() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [reels, setReels] = useState([]);
  const [scouts, setScouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { data: profileData } = await athleteService.getProfile();
      setProfile(profileData);

      try {
        const { data: reelsData } = await reelService.getReels();
        const reelItems = Array.isArray(reelsData) ? reelsData : (reelsData?.content || []);
        setReels(reelItems.filter(r => r.athleteId === profileData?.id));
      } catch (e) {
        console.warn("Reels fetch skipped:", e);
      }

      try {
        const { data: scoutsData } = await scoutService.getScoutsWhoShortlisted();
        const scoutItems = Array.isArray(scoutsData) ? scoutsData : (scoutsData?.content || []);
        setScouts(scoutItems);
      } catch (e) {
        console.warn("Scouts fetch skipped:", e);
      }

    } catch (err) {
      if (err.response?.status === 404) {
        setProfile(null);
      } else {
        setError('Unable to load athlete overview. Please try refreshing.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const calculateCompleteness = () => {
    if (!profile) return 25;
    const fields = ['name', 'sport', 'city', 'state', 'bio', 'photoUrl', 'videoUrl'];
    const filled = fields.filter(f => profile[f] && profile[f].toString().trim().length > 0).length;
    return Math.round((filled / fields.length) * 100);
  };

  const completeness = calculateCompleteness();
  const athleteDisplayName = formatDisplayName(profile?.name);

  return (
    <AthleteLayout>
      <div className="athlete-dashboard-container">
        
        {/* Header Bar */}
        <div className="dashboard-header-bar">
          <div>
            <h1 className="dashboard-title">Athlete Hub</h1>
            <p className="dashboard-subtitle">Manage your performance reels, monitor scout interest, and expand your sporting network.</p>
          </div>
          <div className="dashboard-header-actions">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => navigate('/athlete/profile')}
            >
              <span>View Portfolio</span>
            </Button>
            <Button 
              variant="primary" 
              size="sm"
              onClick={() => navigate('/athlete/profile')}
            >
              <Plus size={15} />
              <span>Upload Video</span>
            </Button>
          </div>
        </div>

        {error ? (
          <div className="dashboard-error-card">
            <AlertCircle size={40} className="error-icon" />
            <h3>Connection Error</h3>
            <p>{error}</p>
            <Button variant="primary" size="sm" onClick={fetchDashboardData}>
              <RefreshCw size={15} />
              <span>Retry</span>
            </Button>
          </div>
        ) : loading ? (
          <div className="dashboard-loading-skeleton">
            <div className="skeleton-card" style={{ height: '180px' }} />
            <div className="skeleton-grid-3">
              <div className="skeleton-card" style={{ height: '120px' }} />
              <div className="skeleton-card" style={{ height: '120px' }} />
              <div className="skeleton-card" style={{ height: '120px' }} />
            </div>
          </div>
        ) : (
          <div className="dashboard-content-flow">
            
            {/* Athlete Profile Welcome Card */}
            <div className="dashboard-profile-hero">
              <div className="hero-profile-info">
                <div className="hero-avatar">
                  {profile?.photoUrl ? (
                    <img src={profile.photoUrl} alt="Athlete" />
                  ) : (
                    <span>{profile?.name ? profile.name.charAt(0).toUpperCase() : 'A'}</span>
                  )}
                </div>
                <div className="hero-text-details">
                  <div className="hero-badges">
                    <Badge variant="accent">{profile?.sport || 'Cricket'}</Badge>
                    <Badge variant="secondary">{profile?.ageGroup || 'U19'}</Badge>
                    {profile?.city && (
                      <span className="hero-location-text">
                        <MapPin size={13} />
                        {profile.city}{profile.state ? `, ${profile.state}` : ''}
                      </span>
                    )}
                  </div>
                  <h2 className="hero-athlete-name">{athleteDisplayName}</h2>
                  <p className="hero-bio-line">
                    {profile?.bio || 'Add a personal sporting bio to introduce yourself to scouts and talent directors.'}
                  </p>
                </div>
              </div>

              {/* Profile Readiness Meter */}
              <div className="hero-readiness-box">
                <div className="readiness-header">
                  <span className="readiness-label">Profile Readiness</span>
                  <span className="readiness-val font-mono">{completeness}%</span>
                </div>
                <div className="readiness-track">
                  <div className="readiness-fill" style={{ width: `${completeness}%` }} />
                </div>
                <p className="readiness-tip">
                  {completeness >= 80 
                    ? 'Profile optimized for scout recruitment' 
                    : 'Upload reels and complete bio to maximize discovery'}
                </p>
              </div>
            </div>

            {/* Metrics Overview Grid */}
            <div className="dashboard-stats-grid">
              <div className="metric-box" onClick={() => navigate('/athlete/profile')}>
                <div className="metric-icon-wrap">
                  <Eye size={20} />
                </div>
                <div className="metric-details">
                  <span className="metric-label">Scouts Watching</span>
                  <span className="metric-number font-mono">{scouts.length}</span>
                  <span className="metric-subtext">Academics & clubs tracking</span>
                </div>
              </div>

              <div className="metric-box" onClick={() => navigate('/athlete/profile')}>
                <div className="metric-icon-wrap">
                  <Video size={20} />
                </div>
                <div className="metric-details">
                  <span className="metric-label">Published Reels</span>
                  <span className="metric-number font-mono">{reels.length}</span>
                  <span className="metric-subtext">Performance highlights</span>
                </div>
              </div>

              <div className="metric-box" onClick={() => navigate('/athlete/network')}>
                <div className="metric-icon-wrap">
                  <ShieldCheck size={20} />
                </div>
                <div className="metric-details">
                  <span className="metric-label">Scout Network</span>
                  <span className="metric-number font-mono">{profile?.connectionsCount || 0}</span>
                  <span className="metric-subtext">Connected talent evaluators</span>
                </div>
              </div>

              <div className="metric-box" onClick={() => navigate('/messages')}>
                <div className="metric-icon-wrap">
                  <MessageSquare size={20} />
                </div>
                <div className="metric-details">
                  <span className="metric-label">Direct Messages</span>
                  <span className="metric-number font-mono">Chat</span>
                  <span className="metric-subtext">Scout conversations</span>
                </div>
              </div>
            </div>

            {/* Performance Showcase Callout or Recent Media */}
            <div className="dashboard-lower-grid">
              {/* Left Column: Recent Reels */}
              <div className="dashboard-card">
                <div className="dashboard-card-header">
                  <h3 className="section-title">
                    <Film size={18} />
                    <span>Your Recent Performance Clips</span>
                  </h3>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => navigate('/athlete/profile')}
                  >
                    <span>View All ({reels.length})</span>
                  </Button>
                </div>

                {reels.length === 0 ? (
                  <div className="empty-reels-prompt">
                    <Video size={36} className="empty-icon" />
                    <h4>No clips published yet</h4>
                    <p>Post your match performances, batting/bowling drills, or fitness sessions to be discovered by scouts.</p>
                    <Button 
                      variant="primary" 
                      size="sm"
                      onClick={() => navigate('/athlete/profile')}
                    >
                      <Plus size={15} />
                      <span>Upload Performance Clip</span>
                    </Button>
                  </div>
                ) : (
                  <div className="recent-reels-list">
                    {reels.slice(0, 3).map((reel) => (
                      <div key={reel.id} className="recent-reel-item">
                        <div 
                          className="recent-reel-thumb"
                          onClick={() => setSelectedVideo({ url: reel.videoUrl, title: reel.description, athleteName: profile?.name })}
                        >
                          <video src={reel.videoUrl} preload="metadata" muted />
                          <div className="thumb-play-icon">
                            <Play size={14} />
                          </div>
                        </div>
                        <div className="recent-reel-info">
                          <p className="recent-reel-desc">{reel.description || 'Performance reel'}</p>
                          <span className="recent-reel-likes font-mono">{reel.likeCount || 0} likes</span>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setSelectedVideo({ url: reel.videoUrl, title: reel.description, athleteName: profile?.name })}
                        >
                          <Play size={13} />
                          <span>Watch</span>
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Column: Discover & Engage */}
              <div className="dashboard-card discover-card">
                <div className="dashboard-card-header">
                  <h3 className="section-title">
                    <Compass size={18} />
                    <span>Talent Discovery Feed</span>
                  </h3>
                </div>
                <p className="discover-copy">
                  Watch trending match footage from emerging athletes across India, like top plays, and see what scouts are actively looking for.
                </p>
                <div className="discover-actions">
                  <Button 
                    variant="primary" 
                    size="md"
                    onClick={() => navigate('/athlete/performance')}
                  >
                    <Film size={16} />
                    <span>Open Talent Feed</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    size="md"
                    onClick={() => navigate('/athlete/network')}
                  >
                    <ShieldCheck size={16} />
                    <span>View Scout Network</span>
                  </Button>
                </div>
              </div>
            </div>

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
