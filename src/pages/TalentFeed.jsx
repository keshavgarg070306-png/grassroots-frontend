import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AthleteLayout from '../components/AthleteLayout';
import ScoutLayout from '../components/ScoutLayout';
import VideoReel from '../components/VideoReel';
import VideoPostCard from '../components/VideoPostCard';
import { reelService } from '../services/api';
import { Button, Badge } from '../components/ui';
import { 
  Flame, Video, RefreshCw, Plus, LayoutList, 
  Smartphone, Search, ChevronUp, ChevronDown, 
  Sparkles, ShieldCheck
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

export default function TalentFeed() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('reels'); // Default: 'reels' (1 by 1) | 'grid' (timeline)
  const [currentReelIndex, setCurrentReelIndex] = useState(0);

  const viewportRef = useRef(null);

  const isScout = user?.role === 'SCOUT';
  const LayoutWrapper = isScout ? ScoutLayout : AthleteLayout;

  const fetchFeed = async () => {
    try {
      setLoading(true);
      const { data } = await reelService.getReels();
      const realReels = Array.isArray(data) ? data : (data?.content || []);
      if (realReels && realReels.length > 0) {
        setReels([...realReels, ...DEMO_DISCOVERY_REELS]);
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

  // Filter reels
  const filteredReels = reels.filter(reel => {
    const matchesCategory = activeFilter === 'ALL' || (reel.sport || 'Cricket').toLowerCase() === activeFilter.toLowerCase();
    const query = searchQuery.trim().toLowerCase();
    if (!query) return matchesCategory;

    return matchesCategory && (
      (reel.athleteName || '').toLowerCase().includes(query) ||
      (reel.description || '').toLowerCase().includes(query) ||
      (reel.city || '').toLowerCase().includes(query) ||
      (reel.state || '').toLowerCase().includes(query) ||
      (reel.sport || '').toLowerCase().includes(query)
    );
  });

  // Snap Scroll Helper
  const scrollToReel = (index) => {
    if (viewportRef.current) {
      const targetIndex = Math.max(0, Math.min(index, filteredReels.length - 1));
      const reelHeight = viewportRef.current.clientHeight;
      viewportRef.current.scrollTo({
        top: targetIndex * reelHeight,
        behavior: 'smooth'
      });
      setCurrentReelIndex(targetIndex);
    }
  };

  // Scroll listener to update active reel index
  const handleViewportScroll = () => {
    if (viewportRef.current) {
      const reelHeight = viewportRef.current.clientHeight;
      if (reelHeight > 0) {
        const index = Math.round(viewportRef.current.scrollTop / reelHeight);
        if (index !== currentReelIndex && index >= 0 && index < filteredReels.length) {
          setCurrentReelIndex(index);
        }
      }
    }
  };

  // Keyboard navigation: ArrowUp / ArrowDown
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (viewMode !== 'reels') return;
      if (e.key === 'ArrowDown' || e.key === 'j') {
        e.preventDefault();
        scrollToReel(currentReelIndex + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'k') {
        e.preventDefault();
        scrollToReel(currentReelIndex - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentReelIndex, filteredReels.length, viewMode]);

  const resetReelPosition = () => {
    setCurrentReelIndex(0);
    if (viewportRef.current) {
      viewportRef.current.scrollTop = 0;
    }
  };

  const handleDeletePost = async (reelId) => {
    if (!window.confirm("Are you sure you want to delete this performance post?")) return;
    try {
      await reelService.deleteReel(reelId);
      setReels(prev => prev.filter(r => r.id !== reelId));
    } catch (err) {
      alert("Failed to delete post: " + (err.response?.data?.message || err.message));
    }
  };

  return (
    <LayoutWrapper>
      <div className="talent-feed-page snap-reels-mode">
        
        {/* Compact Sticky Top Navigation Bar */}
        <header className="feed-compact-topbar">
          <div className="feed-topbar-row">
            <div className="feed-topbar-left">
              <div className="feed-pulse-indicator" title="Live Talent Radar">
                <span className="pulse-dot" />
                <span className="pulse-text">REELS RADAR</span>
              </div>

              {/* View Switcher: Reels (1-by-1) vs Grid */}
              <div className="view-mode-toggle" role="group" aria-label="Feed mode">
                <button
                  type="button"
                  className={`view-mode-btn ${viewMode === 'reels' ? 'active' : ''}`}
                  onClick={() => setViewMode('reels')}
                  title="One-by-One Snap Reels"
                >
                  <Smartphone size={15} />
                  <span>Reels</span>
                </button>
                <button
                  type="button"
                  className={`view-mode-btn ${viewMode === 'grid' ? 'active' : ''}`}
                  onClick={() => setViewMode('grid')}
                  title="Multi-Card Timeline Grid"
                >
                  <LayoutList size={15} />
                  <span>Grid</span>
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
                  placeholder="Search athletes, drills…"
                  value={searchQuery}
                  onChange={e => {
                    setSearchQuery(e.target.value);
                    resetReelPosition();
                  }}
                />
                {searchQuery && (
                  <button 
                    type="button" 
                    className="feed-search-clear" 
                    onClick={() => {
                      setSearchQuery('');
                      resetReelPosition();
                    }}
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

          {/* Horizontal Sports Category Pill Bar */}
          <div className="feed-pills-bar">
            <div className="sport-pills-scroll">
              {SPORTS_CATEGORIES.map(sport => {
                const isActive = activeFilter === sport;
                return (
                  <button
                    key={sport}
                    type="button"
                    className={`sport-pill-button ${isActive ? 'active' : ''}`}
                    onClick={() => {
                      setActiveFilter(sport);
                      resetReelPosition();
                    }}
                  >
                    {sport}
                  </button>
                );
              })}
            </div>

            <div className="feed-counter-badge font-mono">
              {filteredReels.length > 0 ? (
                viewMode === 'reels' 
                  ? `${currentReelIndex + 1} / ${filteredReels.length}`
                  : `${filteredReels.length} ${filteredReels.length === 1 ? 'Clip' : 'Clips'}`
              ) : '0 Clips'}
            </div>
          </div>
        </header>

        {/* Loading / Empty States */}
        {loading ? (
          <div className="feed-status-card">
            <RefreshCw size={36} className="spin text-accent" />
            <h3>Loading Performance Reels</h3>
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
        ) : viewMode === 'reels' ? (
          /* ========================================================
             EXCLUSIVE ONE-BY-ONE SNAP REELS STREAM
          ======================================================== */
          <div className="reels-stage-wrapper">
            
            {/* The One-by-One Snap Scroll Viewport */}
            <div 
              className="reels-exclusive-viewport" 
              ref={viewportRef}
              onScroll={handleViewportScroll}
            >
              {filteredReels.map((reel, idx) => (
                <div key={reel.id} className="exclusive-reel-slide">
                  <VideoReel 
                    data={reel} 
                    onDelete={handleDeletePost} 
                    isActive={idx === currentReelIndex}
                  />
                </div>
              ))}
            </div>

            {/* Desktop Up / Down Floating Navigator */}
            <div className="reels-nav-controls-desktop" aria-label="Reel navigation">
              <button
                type="button"
                className="reels-arrow-btn"
                disabled={currentReelIndex === 0}
                onClick={() => scrollToReel(currentReelIndex - 1)}
                title="Previous Reel (Arrow Up)"
                aria-label="Previous Reel"
              >
                <ChevronUp size={22} />
              </button>

              <div className="reels-index-indicator font-mono">
                <span>{currentReelIndex + 1}</span>
                <span className="reels-index-divider">/</span>
                <span>{filteredReels.length}</span>
              </div>

              <button
                type="button"
                className="reels-arrow-btn"
                disabled={currentReelIndex >= filteredReels.length - 1}
                onClick={() => scrollToReel(currentReelIndex + 1)}
                title="Next Reel (Arrow Down)"
                aria-label="Next Reel"
              >
                <ChevronDown size={22} />
              </button>
            </div>

          </div>
        ) : (
          /* ========================================================
             MULTI-CARD GRID VIEW (FALLBACK)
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
        )}

      </div>
    </LayoutWrapper>
  );
}
