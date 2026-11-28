import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AthleteLayout from '../components/AthleteLayout';
import ScoutLayout from '../components/ScoutLayout';
import VideoPostCard from '../components/VideoPostCard';
import VideoReel from '../components/VideoReel';
import { reelService } from '../services/api';
import { Button, Badge, Input } from '../components/ui';
import { 
  Flame, Video, RefreshCw, Plus, LayoutList, 
  Smartphone, Search, Trophy, Filter, Compass, 
  Sparkles, Calendar, ShieldCheck, ChevronRight, User
} from 'lucide-react';
import './TalentFeed.css';

const DEMO_DISCOVERY_REELS = [
  {
    id: 101,
    athleteId: 1,
    athleteName: 'Ranjit Bajaj',
    athleteUsername: 'ranjit_cricket',
    sport: 'Cricket',
    city: 'Chandigarh',
    state: 'Punjab',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1531415074868-036b107e775a?auto=format&fit=crop&w=800&q=80',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-cricket-player-batting-on-pitch-41130-large.mp4',
    description: 'Clinical Cover Drive & Front Foot Defense against 140km/h pace in State Semis #cricket #baller #grassroots',
    likesCount: 1420,
    commentsCount: 38,
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: 102,
    athleteId: 2,
    athleteName: 'Ishan Gupta',
    athleteUsername: 'ishan_striker',
    sport: 'Football',
    city: 'Mumbai',
    state: 'Maharashtra',
    photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-soccer-player-kicking-the-ball-in-the-field-34533-large.mp4',
    description: 'Top-corner dipping free kick from 28 yards out in Mumbai League Finals #football #striker #prospect',
    likesCount: 2840,
    commentsCount: 64,
    createdAt: new Date(Date.now() - 3600000 * 8).toISOString()
  },
  {
    id: 103,
    athleteId: 3,
    athleteName: 'Priya Verma',
    athleteUsername: 'priya_court',
    sport: 'Basketball',
    city: 'Bengaluru',
    state: 'Karnataka',
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=800&q=80',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-basketball-player-scoring-a-basket-40455-large.mp4',
    description: 'High-speed fastbreak crossover with step-back buzzer beater #basketball #crossover #defense',
    likesCount: 1980,
    commentsCount: 42,
    createdAt: new Date(Date.now() - 3600000 * 18).toISOString()
  },
  {
    id: 104,
    athleteId: 4,
    athleteName: 'Arjun Nair',
    athleteUsername: 'arjun_sprinter',
    sport: 'Athletics',
    city: 'Kochi',
    state: 'Kerala',
    photoUrl: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=200&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=800&q=80',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-athlete-getting-ready-to-run-on-the-running-track-40742-large.mp4',
    description: '100m sprint block start drill with explosive drive phase breakdown #athletics #track #speed',
    likesCount: 1150,
    commentsCount: 29,
    createdAt: new Date(Date.now() - 3600000 * 26).toISOString()
  }
];

const SPORTS_CATEGORIES = ['ALL', 'Cricket', 'Football', 'Basketball', 'Badminton', 'Athletics', 'Tennis', 'Kabaddi'];

const TRENDING_PROSPECTS = [
  { id: 1, name: 'Ranjit Bajaj', sport: 'Cricket', city: 'Chandigarh', rating: '9.4' },
  { id: 2, name: 'Ishan Gupta', sport: 'Football', city: 'Mumbai', rating: '9.2' },
  { id: 3, name: 'Priya Verma', sport: 'Basketball', city: 'Bengaluru', rating: '9.0' },
  { id: 4, name: 'Arjun Nair', sport: 'Athletics', city: 'Kochi', rating: '8.8' }
];

export default function TalentFeed() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('timeline'); // 'timeline' | 'theater'

  const isScout = user?.role === 'SCOUT';
  const LayoutWrapper = isScout ? ScoutLayout : AthleteLayout;

  const fetchFeed = async () => {
    try {
      setLoading(true);
      const { data } = await reelService.getReels();
      const realReels = Array.isArray(data) ? data : (data?.content || []);
      if (realReels && realReels.length > 0) {
        // Merge real uploaded reels with discovery demo reels
        const combined = [...realReels, ...DEMO_DISCOVERY_REELS];
        setReels(combined);
      } else {
        setReels(DEMO_DISCOVERY_REELS);
      }
    } catch (e) {
      console.warn("Could not fetch real reels, using discovery fallback:", e);
      setReels(DEMO_DISCOVERY_REELS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeed();
  }, []);

  const handleDeletePost = async (reelId) => {
    if (!window.confirm("Are you sure you want to delete this performance post?")) return;
    try {
      await reelService.deleteReel(reelId);
      setReels(prev => prev.filter(r => r.id !== reelId));
    } catch (err) {
      alert("Failed to delete post: " + (err.response?.data?.message || err.message));
    }
  };

  // Filter by category and search query
  const filteredReels = reels.filter(reel => {
    const matchesCategory = activeFilter === 'ALL' || (reel.sport || 'Cricket').toLowerCase() === activeFilter.toLowerCase();
    const query = searchQuery.trim().toLowerCase();
    if (!query) return matchesCategory;

    const matchesQuery = 
      (reel.athleteName || '').toLowerCase().includes(query) ||
      (reel.description || '').toLowerCase().includes(query) ||
      (reel.city || '').toLowerCase().includes(query) ||
      (reel.state || '').toLowerCase().includes(query) ||
      (reel.sport || '').toLowerCase().includes(query);

    return matchesCategory && matchesQuery;
  });

  return (
    <LayoutWrapper>
      <div className="talent-feed-page">
        
        {/* Sleek, Compact Sticky Navigation & Filter Bar */}
        <header className="feed-compact-topbar">
          <div className="feed-topbar-row">
            <div className="feed-topbar-left">
              <div className="feed-pulse-indicator" title="Live Talent Radar">
                <span className="pulse-dot" />
                <span className="pulse-text">RADAR FEED</span>
              </div>

              {/* View Mode Toggle */}
              <div className="view-mode-toggle" role="group" aria-label="Feed display mode">
                <button
                  type="button"
                  className={`view-mode-btn ${viewMode === 'timeline' ? 'active' : ''}`}
                  onClick={() => setViewMode('timeline')}
                  title="Timeline Cards Feed"
                >
                  <LayoutList size={15} />
                  <span>Timeline</span>
                </button>
                <button
                  type="button"
                  className={`view-mode-btn ${viewMode === 'theater' ? 'active' : ''}`}
                  onClick={() => setViewMode('theater')}
                  title="Full-Screen Vertical Reels"
                >
                  <Smartphone size={15} />
                  <span>Reels</span>
                </button>
              </div>
            </div>

            <div className="feed-topbar-right">
              {/* Search Bar */}
              <div className="feed-search-wrap">
                <Search size={14} className="feed-search-icon" />
                <input
                  type="text"
                  className="feed-search-input"
                  placeholder="Search athletes, cities, drills…"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button 
                    type="button" 
                    className="feed-search-clear" 
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                  >
                    ✕
                  </button>
                )}
              </div>

              {!isScout && (
                <button
                  type="button"
                  className="feed-upload-action-btn"
                  onClick={() => navigate('/athlete/profile')}
                  title="Upload Video Reel"
                >
                  <Plus size={15} />
                  <span>Post Reel</span>
                </button>
              )}
            </div>
          </div>

          {/* Horizontal Sports Filter Pill Bar */}
          <div className="feed-pills-bar">
            <div className="sport-pills-scroll">
              {SPORTS_CATEGORIES.map(sport => {
                const isActive = activeFilter === sport;
                return (
                  <button
                    key={sport}
                    type="button"
                    className={`sport-pill-button ${isActive ? 'active' : ''}`}
                    onClick={() => setActiveFilter(sport)}
                  >
                    {sport}
                  </button>
                );
              })}
            </div>

            <div className="feed-counter-badge font-mono">
              {filteredReels.length} {filteredReels.length === 1 ? 'Clip' : 'Clips'}
            </div>
          </div>
        </header>

        {/* Feed Body Content: 2-Column Responsive Layout */}
        <div className="talent-feed-grid">
          
          {/* Main Feed Stream */}
          <section className="feed-stream-column">
            {loading ? (
              <div className="feed-status-card">
                <RefreshCw size={36} className="spin text-accent" />
                <h3>Loading Performance Feed</h3>
                <p>Retrieving authentic athletic footage and match clips…</p>
              </div>
            ) : filteredReels.length === 0 ? (
              <div className="feed-status-card empty">
                <Video size={48} className="empty-icon" />
                <h3>No Clips Found</h3>
                <p>
                  {searchQuery 
                    ? `No performance clips matching "${searchQuery}" in ${activeFilter === 'ALL' ? 'any sport' : activeFilter}.`
                    : `No ${activeFilter} performance clips available right now.`}
                </p>
                {!isScout && (
                  <Button variant="primary" size="sm" onClick={() => navigate('/athlete/profile')}>
                    <Plus size={15} />
                    <span>Upload the First Clip</span>
                  </Button>
                )}
              </div>
            ) : viewMode === 'timeline' ? (
              /* ========================================================
                 TIMELINE CARD STREAM (EDITORIAL 4:5 FEED)
              ======================================================== */
              <div className="timeline-cards-list">
                {filteredReels.map((reel) => (
                  <VideoPostCard 
                    key={reel.id} 
                    data={reel} 
                    onDelete={handleDeletePost} 
                  />
                ))}
              </div>
            ) : (
              /* ========================================================
                 REELS THEATER VIEW (FULLSCREEN VERTICAL SNAP)
              ======================================================== */
              <div className="theater-stream-box">
                <div className="theater-reels-scroll">
                  {filteredReels.map((reel) => (
                    <VideoReel 
                      key={reel.id} 
                      data={reel} 
                      onDelete={handleDeletePost} 
                    />
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Right Discovery Sidebar (Desktop Only) */}
          <aside className="feed-discovery-sidebar">
            
            {/* Widget 1: Rising Prospects */}
            <div className="sidebar-widget-card">
              <div className="widget-header">
                <div className="widget-title-row">
                  <Flame size={16} className="text-accent" />
                  <h4>Rising Prospects</h4>
                </div>
                <span className="widget-badge font-mono">SCOUT PICKS</span>
              </div>

              <div className="prospects-mini-list">
                {TRENDING_PROSPECTS.map((p) => (
                  <div 
                    key={p.id} 
                    className="prospect-mini-row"
                    onClick={() => isScout ? navigate(`/scout/athlete/${p.id}`) : navigate(`/athlete/profile`)}
                  >
                    <div className="prospect-mini-avatar">
                      {p.name.charAt(0)}
                    </div>
                    <div className="prospect-mini-info">
                      <span className="prospect-mini-name">{p.name}</span>
                      <span className="prospect-mini-sport">{p.sport} • {p.city}</span>
                    </div>
                    <div className="prospect-mini-rating font-mono">
                      ★ {p.rating}
                    </div>
                  </div>
                ))}
              </div>

              <button 
                type="button" 
                className="widget-footer-btn"
                onClick={() => navigate(isScout ? '/scout/dashboard' : '/athlete/profile')}
              >
                <span>Explore Talent Directory</span>
                <ChevronRight size={14} />
              </button>
            </div>

            {/* Widget 2: Upcoming Scout Trials */}
            <div className="sidebar-widget-card">
              <div className="widget-header">
                <div className="widget-title-row">
                  <Calendar size={16} className="text-accent" />
                  <h4>Upcoming Combines</h4>
                </div>
                <span className="widget-badge font-mono">2026 SCHEDULE</span>
              </div>

              <div className="combines-mini-list">
                <div className="combine-entry">
                  <div className="combine-date-box font-mono">
                    <span className="combine-month">DEC</span>
                    <span className="combine-day">14</span>
                  </div>
                  <div className="combine-details">
                    <p className="combine-title">North Zone Cricket Combine</p>
                    <span className="combine-venue">PCA Stadium, Mohali • U19</span>
                  </div>
                </div>

                <div className="combine-entry">
                  <div className="combine-date-box font-mono">
                    <span className="combine-month">JAN</span>
                    <span className="combine-day">08</span>
                  </div>
                  <div className="combine-details">
                    <p className="combine-title">Mumbai City FC Academy Trial</p>
                    <span className="combine-venue">Cooperage Ground, Mumbai • U17</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Widget 3: Scout Network Assurance */}
            <div className="sidebar-widget-card assurance">
              <div className="assurance-header">
                <ShieldCheck size={20} className="text-accent" />
                <h4>Grassroots Verified</h4>
              </div>
              <p className="assurance-desc">
                Every video is checked for authentic athletic gameplay. Scouts can initiate direct recruitment trials on any prospect.
              </p>
            </div>

          </aside>

        </div>

      </div>
    </LayoutWrapper>
  );
}
