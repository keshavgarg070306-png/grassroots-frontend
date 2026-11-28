import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import VideoReel from '../components/VideoReel';
import { reelService } from '../services/api';
import { Sparkles, Video, RefreshCw, Flame, Filter } from 'lucide-react';
import './TalentFeed.css';

const DEFAULT_REELS = [
  {
    id: 101,
    athleteId: 1,
    athleteName: 'Ranjit Bajaj',
    sport: 'Cricket',
    position: 'Top-Order Batsman',
    rank: 'Top 5% National',
    city: 'Chandigarh',
    state: 'Punjab',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-cricket-player-batting-on-pitch-41130-large.mp4',
    description: 'Clinical Cover Drive & Front Foot Defense against 140km/h pace in State Semis #cricket #baller',
    metrics: { velocity: '144 SR', angle: '42.8° Backlift', force: '88 Pwr', stability: '96% Stance' },
    tags: ['COVER DRIVE', 'HIGH STRIKE RATE', 'ELITE TIMING'],
    likesCount: 1420,
    commentsCount: 88
  },
  {
    id: 102,
    athleteId: 2,
    athleteName: 'Ishan Gupta',
    sport: 'Football',
    position: 'Striker / Forward',
    rank: 'Tier-1 Elite Prospect',
    city: 'Mumbai',
    state: 'Maharashtra',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-soccer-player-kicking-the-ball-in-the-field-34533-large.mp4',
    description: 'Top-corner dipping free kick from 28 yards out in Mumbai League Finals #football #striker',
    metrics: { velocity: '95.4 km/h', angle: '28° Arc', force: '920 N', stability: '94% Instep' },
    tags: ['FREE KICK', 'DIPPING SHOT', 'TOP CORNER'],
    likesCount: 2840,
    commentsCount: 165
  }
];

export default function TalentFeed() {
  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('ALL');

  const fetchFeed = async () => {
    try {
      setLoading(true);
      const { data } = await reelService.getReels();
      if (data && data.length > 0) {
        // Combine user uploaded reels with default discovery showcase
        setReels(data);
      } else {
        setReels(DEFAULT_REELS);
      }
    } catch (e) {
      console.warn("Could not fetch real reels, using discovery fallback:", e);
      setReels(DEFAULT_REELS);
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
    <Layout>
      <div className="talent-feed-container">
        
        {/* Top Discovery Filter Bar */}
        <div style={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          background: 'rgba(8, 8, 14, 0.85)',
          backdropFilter: 'blur(12px)',
          padding: '0.85rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#fff', fontWeight: 800, fontFamily: 'Rajdhani', fontSize: '1.25rem' }}>
            <Flame size={20} color="#00ff88" />
            <span>SCOUT TALENT FEED</span>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '2px' }}>
            {sports.map(s => (
              <button
                key={s}
                onClick={() => setActiveFilter(s)}
                style={{
                  background: activeFilter === s ? 'var(--gr-green)' : 'rgba(255, 255, 255, 0.05)',
                  color: activeFilter === s ? '#000000' : '#ffffff',
                  border: activeFilter === s ? 'none' : '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '9999px',
                  padding: '0.35rem 0.85rem',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Vertical Instagram Reel Stream */}
        <div className="reels-list">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '5rem', color: '#888' }}>
              <RefreshCw size={36} className="spin" style={{ margin: '0 auto 1rem', color: '#00ff88' }} />
              <p>Syncing Grassroots Talent Feed...</p>
            </div>
          ) : filteredReels.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '5rem', color: '#888' }}>
              <Video size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
              <p>No {activeFilter} match reels available in this category yet.</p>
            </div>
          ) : (
            filteredReels.map((reel) => (
              <VideoReel key={reel.id} data={reel} />
            ))
          )}
        </div>

      </div>
    </Layout>
  );
}
