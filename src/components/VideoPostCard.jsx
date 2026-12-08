import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Heart, MessageSquare, Bookmark, Share2, 
  Volume2, VolumeX, MapPin, Trophy, ShieldCheck, 
  Play, Pause, Send, Trash2, User, X, Check, Flame, Clock, UserPlus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { reelService, scoutService, trialService, connectionService } from '../services/api';
import { Button, Badge, Input } from './ui';
import ReelComments from './ReelComments';
import './VideoPostCard.css';

export default function VideoPostCard({ data, onDelete }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [currentTimeFormatted, setCurrentTimeFormatted] = useState('0:00');
  const [durationFormatted, setDurationFormatted] = useState('0:00');
  const [liked, setLiked] = useState(data.isLikedByMe || data.isLiked || false);
  const [likesCount, setLikesCount] = useState(data.likesCount || 0);
  const [commentsCount, setCommentsCount] = useState(data.commentsCount || 0);
  const [showComments, setShowComments] = useState(false);
  const [shortlisted, setShortlisted] = useState(false);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [messageType, setMessageType] = useState('CONNECTION_REQUEST');
  const [messageText, setMessageText] = useState('');
  const [trialCity, setTrialCity] = useState('');
  const [trialDate, setTrialDate] = useState('');
  const [sending, setSending] = useState(false);
  const [messageSent, setMessageSent] = useState(false);
  const [connectError, setConnectError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [quickComment, setQuickComment] = useState('');
  const [postingQuickComment, setPostingQuickComment] = useState(false);

  const videoRef = useRef(null);
  const cardRef = useRef(null);

  const isScout = user?.role === 'SCOUT';
  const isAuthor = user?.id && (data.userId === user?.id || (user?.role === 'ATHLETE' && data.athleteId === user?.athleteId));

  // Autoplay video on scroll into view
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

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const current = videoRef.current.currentTime;
      const duration = videoRef.current.duration || 1;
      setProgress((current / duration) * 100);
      setCurrentTimeFormatted(formatTime(current));
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDurationFormatted(formatTime(videoRef.current.duration));
    }
  };

  const handleTogglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
      }
    }
  };

  const handleToggleLike = async () => {
    const newLiked = !liked;
    setLiked(newLiked);
    setLikesCount(prev => newLiked ? prev + 1 : Math.max(0, prev - 1));

    if (data.id) {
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

    if (data.athleteId && isScout) {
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

  const handleSendConnect = async (e) => {
    e.preventDefault();
    if (!messageText.trim()) return;

    setSending(true);
    setConnectError(null);
    try {
      if (messageType === 'CONNECTION_REQUEST') {
        if (!data.athleteUserId) {
          setConnectError('Connection requests are available on registered athlete profiles.');
          return;
        }
        await connectionService.sendRequest(data.athleteUserId, messageText.trim());
      } else if (data.athleteId && trialService.createTrial) {
        await trialService.createTrial({
          athleteId: data.athleteId,
          trialType: messageType,
          city: trialCity || data.city || 'State Academy Complex',
          trialDate: trialDate ? new Date(trialDate).toISOString() : new Date(Date.now() + 7 * 86400000).toISOString(),
          notes: messageText
        });
      }
      setMessageSent(true);
      setTimeout(() => {
        setMessageSent(false);
        setShowConnectModal(false);
        setMessageText('');
        setTrialCity('');
        setTrialDate('');
      }, 1500);
    } catch (err) {
      setConnectError(err.response?.data?.message || err.response?.data?.error || 'Could not submit request.');
    } finally {
      setSending(false);
    }
  };

  const handleQuickCommentSubmit = async (e) => {
    e.preventDefault();
    if (!quickComment.trim() || postingQuickComment) return;
    setPostingQuickComment(true);
    try {
      await reelService.addComment(data.id, quickComment.trim());
      setCommentsCount(prev => prev + 1);
      setQuickComment('');
      setShowComments(true);
    } catch (err) {
      alert(err.response?.data?.message || 'Could not post comment.');
    } finally {
      setPostingQuickComment(false);
    }
  };

  const handleViewAthlete = () => {
    if (data.athleteUsername) {
      navigate(`/profile/${data.athleteUsername}`);
    } else if (data.athleteId) {
      if (isScout) {
        navigate(`/scout/athlete/${data.athleteId}`);
      } else {
        navigate(`/athlete/profile`);
      }
    }
  };

  const handleShare = (e) => {
    e.stopPropagation();
    const shareUrl = `${window.location.origin}/athlete/performance#post-${data.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Render text with clickable #hashtags
  const renderDescriptionWithTags = (text) => {
    if (!text) return null;
    const parts = text.split(/(#[a-zA-Z0-9_]+)/g);
    return parts.map((part, index) => {
      if (part.startsWith('#')) {
        return (
          <span key={index} className="post-hashtag">
            {part}{' '}
          </span>
        );
      }
      return part;
    });
  };

  const displayLocation = [data.city, data.state].filter(Boolean).join(', ');

  return (
    <article className="sport-post-card" ref={cardRef} id={`post-${data.id}`}>
      
      {/* 1. Author Header Bar */}
      <header className="post-header-bar">
        <div className="post-author-block" onClick={handleViewAthlete}>
          <div className="post-author-avatar-wrap">
            <div className="post-author-avatar">
              {data.photoUrl ? (
                <img src={data.photoUrl} alt="" className="avatar-img" />
              ) : (
                <span>{data.athleteName ? data.athleteName.charAt(0).toUpperCase() : 'A'}</span>
              )}
            </div>
            <span className="post-author-status-dot" title="Active Grassroots Talent" />
          </div>

          <div className="post-author-details">
            <div className="post-author-name-row">
              <h3 className="post-author-name">{data.athleteName || 'Athlete'}</h3>
              {data.athleteUsername && (
                <span className="post-author-username">@{data.athleteUsername}</span>
              )}
              <ShieldCheck size={14} className="badge-shield-icon" title="Verified Talent" />
            </div>
            
            <div className="post-meta-row">
              <span className="post-sport-badge">{data.sport || 'Cricket'}</span>
              {displayLocation && (
                <span className="post-location-tag">
                  <MapPin size={11} />
                  <span>{displayLocation}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="post-header-actions">
          {isScout && (
            <button
              type="button"
              className={`post-action-btn ${shortlisted ? 'active' : ''}`}
              onClick={handleToggleShortlist}
              title={shortlisted ? 'Saved in Watchlist' : 'Add to Watchlist'}
            >
              <Bookmark size={14} fill={shortlisted ? 'currentColor' : 'none'} />
              <span>{shortlisted ? 'Saved' : 'Watchlist'}</span>
            </button>
          )}

          <button
            type="button"
            className="post-action-btn secondary"
            onClick={handleViewAthlete}
            title="View Athlete Profile"
          >
            <User size={13} />
            <span>Profile</span>
          </button>

          {isAuthor && onDelete && (
            <button 
              type="button" 
              className="post-delete-btn"
              title="Delete your post"
              onClick={() => onDelete(data.id)}
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </header>

      {/* 2. Media Presentation Stage */}
      <div className="post-media-stage" onClick={handleTogglePlay}>
        {data.mediaType === 'PHOTO' ? (
          <img 
            src={data.videoUrl} 
            alt={data.description || 'Athlete Performance'} 
            className="post-media-element photo"
          />
        ) : (
          <video
            ref={videoRef}
            src={data.videoUrl}
            poster={data.thumbnailUrl}
            className="post-media-element video"
            loop
            muted={isMuted}
            playsInline
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
          />
        )}

        {/* Floating Top Badges */}
        <div className="media-stage-top-overlay">
          <div className="media-sport-pill">
            <Flame size={12} className="text-accent" />
            <span>{data.sport || 'Cricket'}</span>
          </div>

          {data.mediaType !== 'PHOTO' && (
            <button
              type="button"
              className="media-sound-btn"
              onClick={(e) => {
                e.stopPropagation();
                setIsMuted(!isMuted);
              }}
              title={isMuted ? "Unmute Sound" : "Mute Sound"}
              aria-label={isMuted ? "Unmute audio" : "Mute audio"}
            >
              {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </button>
          )}
        </div>

        {/* Video Overlays */}
        {data.mediaType !== 'PHOTO' && (
          <>
            {/* Play/Pause Animated Indicator */}
            {!isPlaying && (
              <div className="media-play-indicator" aria-hidden="true">
                <div className="play-pulse-circle">
                  <Play size={28} className="play-icon" />
                </div>
              </div>
            )}

            {/* Bottom Gradient with Scrubber and Duration */}
            <div className="media-bottom-controls" onClick={e => e.stopPropagation()}>
              <div className="media-duration-indicator font-mono">
                {currentTimeFormatted} / {durationFormatted}
              </div>
              <div className="media-timeline-track">
                <div className="media-timeline-bar" style={{ width: `${progress}%` }} />
              </div>
            </div>
          </>
        )}
      </div>

      {/* 3. Action Toolbar */}
      <div className="post-action-toolbar">
        <div className="action-toolbar-left">
          <button 
            type="button" 
            className={`action-pill-btn ${liked ? 'active-like' : ''}`}
            onClick={handleToggleLike}
            aria-label="Like performance"
          >
            <Heart size={18} fill={liked ? "#ef4444" : "none"} color={liked ? "#ef4444" : "currentColor"} />
            <span className="font-mono">{likesCount}</span>
          </button>

          <button 
            type="button" 
            className={`action-pill-btn ${showComments ? 'active' : ''}`}
            onClick={() => setShowComments(!showComments)}
            aria-label="View comments"
          >
            <MessageSquare size={18} />
            <span className="font-mono">{commentsCount}</span>
          </button>

          <button 
            type="button" 
            className="action-pill-btn"
            onClick={handleShare}
            title="Share Reel Link"
            aria-label="Share clip link"
          >
            <Share2 size={16} />
            <span>{copied ? 'Copied!' : 'Share'}</span>
          </button>
        </div>

        <div className="action-toolbar-right">
          {isScout && (
            <button
              type="button"
              className="action-trial-btn"
              onClick={() => {
                setConnectError(null);
                setShowConnectModal(true);
              }}
            >
              <UserPlus size={13} />
              <span>Connect</span>
            </button>
          )}
        </div>
      </div>

      {/* 4. Caption & Description */}
      {data.description && (
        <div className="post-caption-box">
          <p className="post-caption-text">
            <strong className="post-author-link" onClick={handleViewAthlete}>
              {data.athleteName || 'Athlete'}
            </strong>{' '}
            {renderDescriptionWithTags(data.description)}
          </p>
          
          <div className="post-timestamp-row">
            <Clock size={11} className="post-clock-icon" />
            <span className="post-timestamp font-mono">
              {data.createdAt 
                ? new Date(data.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
                : 'Verified Clip'}
            </span>
          </div>
        </div>
      )}

      {/* 5. Quick Comment Input on Card */}
      <form onSubmit={handleQuickCommentSubmit} className="post-quick-comment-form">
        <input 
          type="text"
          className="quick-comment-input"
          placeholder="Add a comment or scout feedback…"
          value={quickComment}
          onChange={e => setQuickComment(e.target.value)}
        />
        <button 
          type="submit" 
          className="quick-comment-submit-btn"
          disabled={!quickComment.trim() || postingQuickComment}
          aria-label="Post comment"
        >
          <Send size={14} />
        </button>
      </form>

      {/* 6. Inline Comments Drawer (Expandable) */}
      {showComments && (
        <div className="post-comments-wrapper">
          <ReelComments 
            postId={data.id} 
            initialCount={commentsCount}
            onCountChange={newCount => setCommentsCount(newCount)}
            onClose={() => setShowComments(false)}
          />
        </div>
      )}

      {/* Scout Trial Invite Modal */}
      {showConnectModal && (
        <div className="connect-modal-backdrop" onClick={() => setShowConnectModal(false)}>
          <div className="connect-modal-box" onClick={e => e.stopPropagation()}>
            <div className="connect-modal-header">
              <h3 className="modal-title">
                <Send size={18} />
                <span>Connect with {data.athleteName || 'Athlete'}</span>
              </h3>
              <button 
                type="button" 
                className="modal-close-btn" 
                onClick={() => setShowConnectModal(false)}
              >
                <X size={18} />
              </button>
            </div>
            
            <p className="modal-subtitle">
              Send an official academy scouting inquiry, recruitment trial invitation, or direct message.
            </p>

            {messageSent ? (
              <div className="modal-success-banner">
                <Check size={18} />
                <span>Scout invitation sent directly to {data.athleteName}'s network!</span>
              </div>
            ) : (
              <form onSubmit={handleSendConnect} className="modal-form">
                {connectError && (
                  <div style={{
                    padding: '0.6rem 0.85rem',
                    borderRadius: '4px',
                    background: 'rgba(239, 68, 68, 0.14)',
                    border: '1px solid rgba(239, 68, 68, 0.35)',
                    color: '#ef4444',
                    fontSize: '0.8rem'
                  }}>
                    {connectError}
                  </div>
                )}
                <div className="type-toggle-group">
                  <button
                    type="button"
                    className={`type-toggle-btn ${messageType === 'CONNECTION_REQUEST' ? 'active' : ''}`}
                    onClick={() => { setMessageType('CONNECTION_REQUEST'); setConnectError(null); }}
                  >
                    Connect to Chat
                  </button>
                  <button
                    type="button"
                    className={`type-toggle-btn ${messageType === 'TRIAL_INVITE' ? 'active' : ''}`}
                    onClick={() => { setMessageType('TRIAL_INVITE'); setConnectError(null); }}
                  >
                    Trial Invitation
                  </button>
                </div>

                {messageType === 'TRIAL_INVITE' && (
                  <div className="modal-row-2">
                    <Input 
                      label="Trial Location"
                      placeholder="e.g. PCA Stadium, Mohali"
                      value={trialCity}
                      onChange={e => setTrialCity(e.target.value)}
                    />
                    <Input 
                      label="Proposed Date"
                      type="date"
                      value={trialDate}
                      onChange={e => setTrialDate(e.target.value)}
                    />
                  </div>
                )}

                <div className="modal-field">
                  <label className="form-label">Scout Message</label>
                  <textarea
                    className="form-textarea"
                    rows={3}
                    placeholder={`Write your inquiry (e.g. 'Hello, we were impressed by your match performance in this clip and would like to invite you for an official academy trial.')`}
                    value={messageText}
                    onChange={e => setMessageText(e.target.value)}
                    required
                  />
                </div>

                <div className="modal-actions">
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm"
                    onClick={() => setShowConnectModal(false)}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    variant="primary" 
                    size="sm"
                    disabled={sending}
                  >
                    {sending ? 'Sending…' : 'Send Invitation'}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </article>
  );
}
