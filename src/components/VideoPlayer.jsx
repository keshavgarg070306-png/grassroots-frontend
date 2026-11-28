import React, { useEffect, useRef } from 'react';
import { Play, X, Shield, Activity, Maximize2, Sparkles, Volume2, Video } from 'lucide-react';
import './VideoPlayer.css';

export default function VideoPlayer({ url, videoUrl, title, description, athleteName, onClose, video }) {
  const actualUrl = video?.url || video?.videoUrl || videoUrl || url;
  const actualTitle = video?.title || title || description || video?.description || 'Match Footage & Biomechanical Tracking';
  const actualAthlete = video?.athleteName || athleteName || '';
  const videoRef = useRef(null);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // If no video URL is provided, DO NOT render modal at all
  if (!actualUrl) {
    return null;
  }

  // Helper to parse YouTube/Vimeo URLs into embed links
  const isEmbed = (link) => {
    if (!link) return false;
    return link.includes('youtube.com') || link.includes('youtu.be') || link.includes('vimeo.com');
  };

  const getEmbedUrl = (link) => {
    if (!link) return null;
    if (link.includes('youtube.com') || link.includes('youtu.be')) {
      const id = link.split('v=')[1]?.split('&')[0] || link.split('/').pop();
      return `https://www.youtube.com/embed/${id}?autoplay=1&controls=1&modestbranding=1&rel=0`;
    }
    if (link.includes('vimeo.com')) {
      const id = link.split('/').pop();
      return `https://player.vimeo.com/video/${id}?autoplay=1`;
    }
    return link;
  };

  const isEmbedVideo = isEmbed(actualUrl);

  return (
    <div className="tactical-modal-backdrop" onClick={onClose}>
      <div className="tactical-modal-content" onClick={e => e.stopPropagation()}>
        
        {/* Top HUD Modal Bar */}
        <div className="modal-hud-header">
          <div className="modal-hud-left">
            <div className="rec-indicator">
              <span className="rec-dot" />
              <span>RADAR PLAYBACK HUD</span>
            </div>
            <div className="modal-video-title">
              {actualTitle}
            </div>
          </div>

          <div className="modal-hud-right">
            {actualAthlete && (
              <span className="hud-athlete-badge">TARGET: {actualAthlete.toUpperCase()}</span>
            )}
            {onClose && (
              <button 
                type="button" 
                className="btn-modal-close" 
                onClick={onClose}
                aria-label="Close Video Player"
              >
                <X size={20} />
              </button>
            )}
          </div>
        </div>

        {/* Video Canvas */}
        <div className="tactical-player-wrapper">
          {/* Scout HUD Overlay Corners */}
          <div className="player-hud">
            <div className="hud-corners">
              <div className="corner tl" />
              <div className="corner tr" />
              <div className="corner bl" />
              <div className="corner br" />
            </div>
            <div className="hud-telemetry-badge">
              <Sparkles size={12} />
              <span>AI POSE ESTIMATION ACTIVE</span>
            </div>
          </div>

          {isEmbedVideo ? (
            <iframe 
              src={getEmbedUrl(actualUrl)}
              className="tactical-iframe"
              title="Performance Reel"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <video 
              ref={videoRef}
              src={actualUrl}
              className="tactical-video-element"
              controls
              autoPlay
              playsInline
            >
              Your browser does not support high-definition HTML5 video playback.
            </video>
          )}
        </div>

        {/* Bottom Metadata Bar */}
        <div className="modal-hud-footer">
          <div className="hud-time">TELEMETRY TIMECODE: {new Date().toLocaleTimeString()}</div>
          <div className="hud-status-chip">STATUS: VERIFIED MATCH REEL</div>
        </div>

      </div>
    </div>
  );
}
