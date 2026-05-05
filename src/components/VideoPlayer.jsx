import React from 'react';
import { Play, Shield, Activity, Maximize2 } from 'lucide-react';
import './VideoPlayer.css';

export default function VideoPlayer({ url, athleteName }) {
  // Helper to parse YouTube/Vimeo URLs into embed links
  const getEmbedUrl = (link) => {
    if (!link) return null;
    if (link.includes('youtube.com') || link.includes('youtu.be')) {
      const id = link.split('v=')[1]?.split('&')[0] || link.split('/').pop();
      return `https://www.youtube.com/embed/${id}?autoplay=0&controls=1&modestbranding=1&rel=0`;
    }
    if (link.includes('vimeo.com')) {
      const id = link.split('/').pop();
      return `https://player.vimeo.com/video/${id}`;
    }
    return link;
  };

  const embedUrl = getEmbedUrl(url);

  if (!embedUrl) {
    return (
      <div className="player-fallback">
         <Play size={48} className="faded-icon" />
         <p>NO INTEL REEL LINKED</p>
      </div>
    );
  }

  return (
    <div className="tactical-player-wrapper">
      {/* --- Scout HUD Overlay --- */}
      <div className="player-hud">
        <div className="hud-top">
          <div className="hud-recording"><div className="rec-dot" /> REC [PROG_SCAN]</div>
          <div className="hud-time">{new Date().toLocaleTimeString()}</div>
        </div>
        <div className="hud-corners">
          <div className="corner tl" />
          <div className="corner tr" />
          <div className="corner bl" />
          <div className="corner br" />
        </div>
        <div className="hud-athlete-meta">
          <span className="hud-tag">TARGET: {athleteName?.toUpperCase()}</span>
          <span className="hud-tag">ID: GR_HUD_X84</span>
        </div>
      </div>

      <iframe 
        src={embedUrl}
        className="tactical-iframe"
        title="Performance Reel"
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}
