import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AthleteLayout from '../components/AthleteLayout';
import ScoutLayout from '../components/ScoutLayout';
import VideoReel from '../components/VideoReel';
import { reelService } from '../services/api';
import { Flame, Video, RefreshCw, PlusCircle, Filter } from 'lucide-react';
import './TalentFeed.css';

const DEMO_DISCOVERY_REELS = [
  {
    id: 101,
    athleteId: 1,
    athleteName: 'Ranjit Bajaj',
    sport: 'Cricket',
    city: 'Chandigarh',
    state: 'Punjab',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-cricket-player-batting-on-pitch-41130-large.mp4',
    description: 'Clinical Cover Drive & Front Foot Defense against 140km/h pace in State Semis #cricket #baller',
    likesCount: 1420
  },
  {
    id: 102,
    athleteId: 2,
    athleteName: 'Ishan Gupta',
    sport: 'Football',
    city: 'Mumbai',
    state: 'Maharashtra',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-soccer-player-kicking-the-ball-in-the-field-34533-large.mp4',
    description: 'Top-corner dipping free kick from 28 yards out in Mumbai League Finals #football #striker',
    likesCount: 2840
  }
];

export default function TalentFeed() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('ALL');

  const isScout = user?.role === 'SCOUT';
  const LayoutWrapper = isScout ? ScoutLayout : AthleteLayout;

  const fetchFeed = async () => {
    try {
      setLoading(true);
      const { data } = await reelService.getReels();
      const realReels = Array.isArray(data) ? data : (data?.content || []);
      if (realReels && realReels.length > 0) {
        // Real uploaded user reels take priority at the top, followed by discovery clips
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

  const sports = ['ALL', 'Cricket', 'Football', 'Basketball', 'Badminton', 'Athletics'];

  const filteredReels = activeFilter === 'ALL'
    ? reels
    : reels.filter(r => (r.sport || 'Cricket').toLowerCase() === activeFilter.toLowerCase());

  return (
    <LayoutWrapper>
      <div style={{ maxWidth: '640px', margin: '0 auto', paddingBottom: '3rem' }}>
        
        {/* Top Header & Discovery Filter Bar */}
        <div style={{
          background: 'rgba(10, 15, 12, 0.95)',
          border: '1px solid var(--gr-border)',
          borderRadius: '16px',
          padding: '1rem 1.25rem',
          marginBottom: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.85rem',
          boxShadow: 'var(--gr-shadow)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#fff', fontWeight: 800, fontFamily: 'Rajdhani', fontSize: '1.25rem' }}>
              <Flame size={22} color="var(--gr-green)" />
              <span>TALENT REELS FEED</span>
            </div>

            {!isScout && (
              <button
                onClick={() => navigate('/athlete/profile')}
                style={{
                  background: 'var(--gr-green)',
                  color: '#000',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '0.45rem 0.95rem',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  cursor: 'pointer'
                }}
              >
                <PlusCircle size={15} />
                <span>Post Reel</span>
              </button>
            )}
          </div>

          {/* Sport Filter Pills */}
          <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '2px' }}>
            {sports.map(s => (
              <button
                key={s}
                onClick={() => setActiveFilter(s)}
                style={{
                  background: activeFilter === s ? 'var(--gr-green)' : 'rgba(255, 255, 255, 0.05)',
                  color: activeFilter === s ? '#000000' : 'var(--gr-text)',
                  border: activeFilter === s ? 'none' : '1px solid var(--gr-border)',
                  borderRadius: '9999px',
                  padding: '0.35rem 0.85rem',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.2s ease'
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Vertical Reel Stream */}
        <div className="talent-feed-container">
          <div className="reels-list">
            {loading ? (
              <div style={{ textAlign: 'center', padding: '6rem 2rem', color: 'var(--gr-text3)' }}>
                <RefreshCw size={36} className="spin" style={{ margin: '0 auto 1rem', color: 'var(--gr-green)' }} />
                <p>Loading Grassroots Talent Feed...</p>
              </div>
            ) : filteredReels.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '6rem 2rem', color: 'var(--gr-text3)' }}>
                <Video size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
                <p>No {activeFilter} match reels uploaded yet.</p>
              </div>
            ) : (
              filteredReels.map((reel) => (
                <VideoReel key={reel.id} data={reel} />
              ))
            )}
          </div>
        </div>

      </div>
    </LayoutWrapper>
  );
}
