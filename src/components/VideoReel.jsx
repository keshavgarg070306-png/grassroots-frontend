import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Heart, Bookmark, MessageSquare, 
  Share2, Volume2, VolumeX, User, Send, Check, MapPin, X,
  Play, Pause, Flame, ShieldCheck, UserPlus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { reelService, scoutService, trialService, connectionService } from '../services/api';
import { Button, Badge, Input } from './ui';
import ReelComments from './ReelComments';
import './VideoReel.css';

export default function VideoReel({ data, onDelete, isActive = false }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(0);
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

  const videoRef = useRef(null);
  const containerRef = useRef(null);

  const isScout = user?.role === 'SCOUT';

  // Play when this reel becomes the active reel; pause when inactive
  useEffect(() => {
    if (isActive) {
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
      }
    } else {
      if (videoRef.current) {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  }, [isActive]);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const current = videoRef.current.currentTime;
      const duration = videoRef.current.duration || 1;
      setProgress((current / duration) * 100);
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
    const shareUrl = `${window.location.origin}/athlete/feed#reel-${data.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const displayLocation = [data.city, data.state].filter(Boolean).join(', ');

  // Parse clickable hashtags in caption
  const renderDescriptionWithTags = (text) => {
    if (!text) return null;
    const parts = text.split(/(#[a-zA-Z0-9_]+)/g);
    return parts.map((part, index) => {
      if (part.startsWith('#')) {
        return (
          <span key={index} className="reel-hashtag">
            {part}{' '}
          </span>
        );
      }
      return part;
    });
  };

  return (
    <div className="video-reel" ref={containerRef} id={`reel-${data.id}`}>
      
      {/* Media Element (Video or Photo) */}
      <div className="reel-media-viewport" onClick={handleTogglePlay}>
        {data.mediaType === 'PHOTO' ? (
          <img
            src={data.videoUrl}
            alt={data.description || 'Performance highlight'}
            className="reel-video"
            style={{ objectFit: 'contain', background: '#0a0a0a' }}
          />
        ) : (
          <video
            ref={videoRef}
            src={data.videoUrl}
            poster={data.thumbnailUrl}
            className="reel-video"
            loop
            muted={isMuted}
            playsInline
            onTimeUpdate={handleTimeUpdate}
          />
        )}

        {/* Center Play/Pause Pulsing Indicator */}
        {data.mediaType !== 'PHOTO' && !isPlaying && (
          <div className="reel-play-overlay">
            <div className="reel-play-circle">
              <Play size={32} className="play-icon-offset" />
            </div>
          </div>
        )}

        {/* Subtle Top Gradient for Contrast */}
        <div className="reel-top-gradient" />

        {/* Subtle Bottom Gradient for Caption Legibility */}
        <div className="reel-bottom-gradient" />
      </div>

      {/* Floating Top Controls: Sport Badge & Sound Toggle */}
      <div className="reel-top-controls">
        <div className="reel-sport-tag">
          <Flame size={13} className="text-accent" />
          <span>{data.sport || 'Cricket'}</span>
        </div>

        {data.mediaType !== 'PHOTO' && (
          <button 
            type="button"
            className="reel-sound-toggle"
            onClick={(e) => {
              e.stopPropagation();
              setIsMuted(!isMuted);
            }}
            aria-label={isMuted ? "Unmute Sound" : "Mute Sound"}
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
        )}
      </div>

      {/* Right Social Action Rail (TikTok / Instagram Style) */}
      <div className="reel-actions">
        {/* Like */}
        <button 
          type="button"
          className={`reel-action-button ${liked ? 'active-like' : ''}`} 
          onClick={handleToggleLike} 
          title="Like Reel"
          aria-label="Like"
        >
          <Heart fill={liked ? "#ef4444" : "none"} color={liked ? "#ef4444" : "#ffffff"} size={22} />
          <span className="font-mono">{likesCount}</span>
        </button>

        {/* Comments Button */}
        <button 
          type="button"
          className={`reel-action-button ${showComments ? 'active' : ''}`} 
          onClick={() => setShowComments(!showComments)} 
          title="View & Add Comments"
          aria-label="Comments"
        >
          <MessageSquare size={22} color="#ffffff" />
          <span className="font-mono">{commentsCount}</span>
        </button>

        {/* Scout Shortlist Button */}
        {isScout && (
          <button 
            type="button"
            className={`reel-action-button ${shortlisted ? 'active' : ''}`} 
            onClick={handleToggleShortlist} 
            title={shortlisted ? "Saved in Watchlist" : "Save to Watchlist"}
            aria-label="Watchlist"
          >
            <Bookmark fill={shortlisted ? "var(--color-accent)" : "none"} color={shortlisted ? "var(--color-accent)" : "#ffffff"} size={22} />
            <span>{shortlisted ? 'Saved' : 'Watch'}</span>
          </button>
        )}

        {/* Scout Connect / Trial Action */}
        {isScout && (
          <button 
            type="button"
            className="reel-action-button trial-action" 
            onClick={() => {
              setConnectError(null);
              setShowConnectModal(true);
            }} 
            title="Connect or Invite to Trial"
            aria-label="Connect"
          >
            <UserPlus size={20} color="#ffffff" />
            <span>Connect</span>
          </button>
        )}

        {/* View Profile */}
        <button 
          type="button"
          className="reel-action-button" 
          onClick={handleViewAthlete} 
          title="View Athlete Profile"
          aria-label="Profile"
        >
          <User size={22} color="#ffffff" />
          <span>Profile</span>
        </button>

        {/* Share */}
        <button 
          type="button"
          className="reel-action-button" 
          onClick={handleShare} 
          title="Share Reel Link"
          aria-label="Share"
        >
          <Share2 size={20} color={copied ? "var(--color-accent)" : "#ffffff"} />
          <span>{copied ? 'Copied' : 'Share'}</span>
        </button>
      </div>

      {/* Bottom Athlete Info Overlay */}
      <div className="reel-info">
        <div className="athlete-tag">
          <div className="athlete-avatar-mini" onClick={handleViewAthlete}>
            {data.photoUrl ? (
              <img src={data.photoUrl} alt="" className="avatar-img" />
            ) : (
              <span>{data.athleteName ? data.athleteName.charAt(0).toUpperCase() : 'A'}</span>
            )}
          </div>
          
          <div className="athlete-text-col" onClick={handleViewAthlete}>
            <div className="athlete-name-row">
              <span className="athlete-reel-name">{data.athleteName || 'Athlete'}</span>
              <ShieldCheck size={14} className="text-accent" />
              {data.athleteUsername && (
                <span className="athlete-reel-username">@{data.athleteUsername}</span>
              )}
            </div>
            {displayLocation && (
              <span className="location-pill">
                <MapPin size={11} />
                <span>{displayLocation}</span>
              </span>
            )}
          </div>
        </div>

        {data.description && (
          <p className="reel-desc">
            {renderDescriptionWithTags(data.description)}
          </p>
        )}
      </div>

      {/* Bottom Scrubber Timeline Bar */}
      {data.mediaType !== 'PHOTO' && (
        <div className="reel-scrubber-track">
          <div className="reel-scrubber-progress" style={{ width: `${progress}%` }} />
        </div>
      )}

      {/* Comments Drawer (Modal overlay in Theater Mode) */}
      {showComments && (
        <div className="connect-modal-backdrop" onClick={() => setShowComments(false)}>
          <div className="theater-comments-box" onClick={e => e.stopPropagation()}>
            <ReelComments 
              postId={data.id} 
              initialCount={commentsCount}
              onCountChange={newCount => setCommentsCount(newCount)}
              onClose={() => setShowComments(false)}
            />
          </div>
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
                aria-label="Close"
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
                    {sending ? 'Sending...' : 'Send Invitation'}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
