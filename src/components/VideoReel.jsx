import React, { useState, useRef, useEffect } from 'react';
import { Heart, MessageSquare, Bookmark, ShieldCheck, Zap, Activity, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './VideoReel.css';

export default function VideoReel({ data }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAIOn, setIsAIOn] = useState(false);
  const [liked, setLiked] = useState(false);
  const videoRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          videoRef.current?.play();
          setIsPlaying(true);
        } else {
          videoRef.current?.pause();
          setIsPlaying(false);
        }
      },
      { threshold: 0.7 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const toggleAI = () => setIsAIOn(!isAIOn);

  return (
    <div className="video-reel" ref={containerRef}>
      <video
        ref={videoRef}
        src={data.videoUrl}
        className="reel-video"
        loop
        muted
        playsInline
        onClick={() => {
          if (isPlaying) videoRef.current.pause();
          else videoRef.current.play();
          setIsPlaying(!isPlaying);
        }}
      />

      {/* AI Overlay Layer */}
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
                <Zap size={12} /> {data.metrics.velocity}
              </div>
              <div className="metric-badge">
                <Activity size={12} /> {data.metrics.force}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Side Actions */}
      <div className="reel-actions">
        <button className={`action-btn ${liked ? 'active' : ''}`} onClick={() => setLiked(!liked)}>
          <Heart fill={liked ? "var(--gr-green)" : "none"} color={liked ? "var(--gr-green)" : "white"} />
          <span>{data.likes}</span>
        </button>
        <button className="action-btn">
          <MessageSquare />
          <span>{data.comments}</span>
        </button>
        <button className="action-btn">
          <Bookmark />
          <span>SAVE</span>
        </button>
        <button 
          className={`action-btn ai-toggle ${isAIOn ? 'active' : ''}`} 
          onClick={toggleAI}
        >
          <ShieldCheck color={isAIOn ? "var(--gr-green)" : "white"} />
          <span style={{ color: isAIOn ? 'var(--gr-green)' : 'white' }}>AI {isAIOn ? 'ON' : 'OFF'}</span>
        </button>
      </div>

      {/* Athlete Info Overlay */}
      <div className="athlete-info">
        <div className="athlete-header">
          <h3>{data.athleteName} <ShieldCheck size={16} color="var(--gr-green)" /></h3>
          <p>{data.position} • RANK {data.rank} • {data.team}</p>
        </div>
        <div className="athlete-tags">
          {data.tags.map(tag => (
            <span key={tag} className="tag">{tag}</span>
          ))}
        </div>
        <button className="analyze-btn">
          <Info size={14} /> Analyze Athlete
        </button>
      </div>

      {/* Video Progress Bar */}
      <div className="video-progress">
        <motion.div 
          className="progress-fill"
          animate={{ width: isPlaying ? '100%' : '0%' }}
          transition={{ duration: 15, ease: "linear", repeat: Infinity }}
        />
      </div>
    </div>
  );
}
