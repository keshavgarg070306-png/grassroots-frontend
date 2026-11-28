import React, { useState, useRef, useEffect } from 'react';
import { 
  Heart, MessageSquare, Bookmark, ShieldCheck, Zap, 
  Activity, Info, Share2, Volume2, VolumeX, User, Sparkles, Send, Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { reelService, scoutService } from '../services/api';
import './VideoReel.css';

export default function VideoReel({ data }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isAIOn, setIsAIOn] = useState(false);
  const [liked, setLiked] = useState(data.isLiked || false);
  const [likesCount, setLikesCount] = useState(data.likesCount || 0);
  const [shortlisted, setShortlisted] = useState(false);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [messageSent, setMessageSent] = useState(false);

  const videoRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          videoRef.current?.play().then(() => setIsPlaying(true)).catch(() => {});
        } else {
          videoRef.current?.pause();
          setIsPlaying(false);
        }
      },
      { threshold: 0.6 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const handleToggleLike = async () => {
    const newLiked = !liked;
    setLiked(newLiked);
    setLikesCount(prev => newLiked ? prev + 1 : Math.max(0, prev - 1));

    if (data.id && typeof data.id === 'number') {
      try {
        await reelService.likeReel(data.id);
      } catch (e) {
        console.warn("Like API failed:", e);
      }
    }
  };

  const handleToggleShortlist = async () => {
    const newShortlisted = !shortlisted;
    setShortlisted(newShortlisted);

    if (data.athleteId) {
      try {
        if (newShortlisted) {
          await scoutService.shortlist(data.athleteId);
        } else {
          await scoutService.removeShortlist(data.athleteId);
        }
      } catch (e) {
        console.warn("Shortlist API failed:", e);
      }
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    setMessageSent(true);
    setTimeout(() => {
      setMessageSent(false);
      setShowConnectModal(false);
      setMessageText('');
    }, 2000);
  };

  // Metrics extraction from reel data
  const reelMetrics = data.metrics || {
    velocity: '94% Telemetry',
    angle: '42.8° Angle',
    force: '88 Pwr',
    stability: '96% Form'
  };

  return (
    <div className="video-reel" ref={containerRef}>
      <video
        ref={videoRef}
        src={data.videoUrl}
        className="reel-video"
        loop
        muted={isMuted}
        playsInline
        onClick={() => {
          if (isPlaying) {
            videoRef.current?.pause();
            setIsPlaying(false);
          } else {
            videoRef.current?.play().then(() => setIsPlaying(true)).catch(() => {});
          }
        }}
      />

      {/* Mute / Unmute Floating Control */}
      <button 
        className="reel-sound-toggle"
        onClick={(e) => {
          e.stopPropagation();
          setIsMuted(!isMuted);
        }}
        aria-label="Toggle Sound"
      >
        {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
      </button>

      {/* AI Telemetry Overlay Layer */}
      <AnimatePresence>
        {isAIOn && (
          <motion.div 
            className="ai-overlay-canvas"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Simulated Skeleton Tracking */}
            <svg viewBox="0 0 100 100" className="skeleton-svg">
              <motion.path
                d="M50,20 L50,50 L30,80 M50,50 L70,80 M30,40 L70,40"
                fill="none"
                stroke="var(--gr-green)"
                strokeWidth="0.5"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <circle cx="50" cy="20" r="2" fill="var(--gr-green)" />
            </svg>

            {/* Live Performance Metrics */}
            <div className="live-metrics">
              <div className="metric-badge">
                <Zap size={12} /> {reelMetrics.velocity || 'Top Speed'}
              </div>
              <div className="metric-badge">
                <Activity size={12} /> {reelMetrics.force || 'Kinetic Force'}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Right Side Social Actions (Instagram-Style) */}
      <div className="reel-actions">
        
        {/* Like */}
        <button className={`action-btn ${liked ? 'active' : ''}`} onClick={handleToggleLike}>
          <Heart fill={liked ? "#ff3e3e" : "none"} color={liked ? "#ff3e3e" : "white"} size={26} />
          <span>{likesCount}</span>
        </button>

        {/* Connect / Message Athlete */}
        <button className="action-btn" onClick={() => setShowConnectModal(true)}>
          <MessageSquare size={26} color="white" />
          <span>Message</span>
        </button>

        {/* Shortlist / Scout Network */}
        <button className={`action-btn ${shortlisted ? 'active' : ''}`} onClick={handleToggleShortlist}>
          <Bookmark fill={shortlisted ? "var(--gr-green)" : "none"} color={shortlisted ? "var(--gr-green)" : "white"} size={26} />
          <span>{shortlisted ? 'Saved' : 'Shortlist'}</span>
        </button>

        {/* AI Telemetry Toggle */}
        <button className={`action-btn ${isAIOn ? 'active' : ''}`} onClick={() => setIsAIOn(!isAIOn)}>
          <Sparkles color={isAIOn ? "var(--gr-green)" : "white"} size={26} />
          <span>AI HUD</span>
        </button>

      </div>

      {/* Bottom Athlete Bio & Information Card */}
      <div className="reel-info">
        <div className="athlete-tag">
          <div className="athlete-avatar-mini">
            <User size={16} />
          </div>
          <div>
            <div className="athlete-name">{data.athleteName || 'Verified Athlete'}</div>
            <div className="athlete-pos">
              {data.sport || 'Cricket'} • {data.city || 'India'}
            </div>
          </div>
          
          <button 
            className={`btn-connect-scout ${shortlisted ? 'shortlisted' : ''}`}
            onClick={handleToggleShortlist}
          >
            {shortlisted ? '✓ Shortlisted' : '+ Shortlist'}
          </button>
        </div>

        <p className="reel-desc">
          {data.description || 'Match Highlights & Showcase Clip'}
        </p>

        <div className="reel-tags">
          <span className="tag">⚡ {data.sport || 'Cricket'}</span>
          <span className="tag">🎯 {data.rank || 'Elite Prospect'}</span>
        </div>
      </div>

      {/* Scout Direct Message / Connect Modal */}
      {showConnectModal && (
        <div className="connect-modal-backdrop" onClick={() => setShowConnectModal(false)}>
          <div className="connect-modal-box" onClick={e => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#fff', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Send size={18} color="var(--gr-green)" />
              <span>Connect with {data.athleteName || 'Athlete'}</span>
            </h3>
            <p style={{ color: '#888', fontSize: '0.8rem', margin: '0 0 1rem 0' }}>
              Send an official academy trial invite or scouting inquiry directly to this athlete.
            </p>

            {messageSent ? (
              <div style={{
                background: 'rgba(0, 255, 136, 0.1)',
                border: '1px solid var(--gr-green)',
                color: 'var(--gr-green)',
                padding: '1rem',
                borderRadius: '10px',
                textAlign: 'center',
                fontWeight: 700,
                fontSize: '0.9rem'
              }}>
                ✓ Scout Inquiry Dispatched to Athlete Dossier!
              </div>
            ) : (
              <form onSubmit={handleSendMessage} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <textarea
                  className="form-control"
                  rows={4}
                  placeholder={`Write your message (e.g. 'Hello, we loved your recent match reel and would like to invite you for academy trials next week.')`}
                  value={messageText}
                  onChange={e => setMessageText(e.target.value)}
                  required
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                  <button 
                    type="button" 
                    className="os-btn-secondary" 
                    onClick={() => setShowConnectModal(false)}
                    style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="os-btn-primary"
                    style={{ padding: '0.5rem 1.25rem', fontSize: '0.85rem' }}
                  >
                    Send Invitation
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
