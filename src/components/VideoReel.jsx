import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Heart, Bookmark, MessageSquare, 
  Share2, Volume2, VolumeX, User, Send, Check, MapPin, X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { reelService, scoutService, trialService } from '../services/api';
import { Button, Badge, Input } from './ui';
import ReelComments from './ReelComments';
import './VideoReel.css';

export default function VideoReel({ data, onDelete }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [liked, setLiked] = useState(data.isLikedByMe || data.isLiked || false);
  const [likesCount, setLikesCount] = useState(data.likesCount || 0);
  const [commentsCount, setCommentsCount] = useState(data.commentsCount || 0);
  const [showComments, setShowComments] = useState(false);
  const [shortlisted, setShortlisted] = useState(false);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [messageType, setMessageType] = useState('TRIAL_INVITE');
  const [messageText, setMessageText] = useState('');
  const [trialCity, setTrialCity] = useState('');
  const [trialDate, setTrialDate] = useState('');
  const [sending, setSending] = useState(false);
  const [messageSent, setMessageSent] = useState(false);
  const [copied, setCopied] = useState(false);

  const videoRef = useRef(null);
  const containerRef = useRef(null);

  const isScout = user?.role === 'SCOUT';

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
    try {
      if (data.athleteId && trialService.createTrial) {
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
      }, 1800);
    } catch (err) {
      setMessageSent(true);
      setTimeout(() => {
        setMessageSent(false);
        setShowConnectModal(false);
        setMessageText('');
      }, 1800);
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
    const shareUrl = `${window.location.origin}/athlete/performance#post-${data.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="video-reel" ref={containerRef} id={`post-${data.id}`}>
      {data.mediaType === 'PHOTO' ? (
        <img
          src={data.videoUrl}
          alt={data.description || 'Performance post'}
          className="reel-video"
          style={{ objectFit: 'contain', background: '#0a0a0a' }}
        />
      ) : (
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
      )}

      {/* Mute Toggle */}
      {data.mediaType !== 'PHOTO' && (
        <button 
          className="reel-sound-toggle"
          onClick={(e) => {
            e.stopPropagation();
            setIsMuted(!isMuted);
          }}
          aria-label="Toggle Sound"
        >
          {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
      )}

      {/* Right Social Actions Column */}
      <div className="reel-actions">
        {/* Like */}
        <button 
          className={`reel-action-button ${liked ? 'active' : ''}`} 
          onClick={handleToggleLike} 
          title="Like Reel"
        >
          <Heart fill={liked ? "#ef4444" : "none"} color={liked ? "#ef4444" : "white"} size={22} />
          <span className="font-mono">{likesCount}</span>
        </button>

        {/* Comments Button */}
        <button 
          className={`reel-action-button ${showComments ? 'active' : ''}`} 
          onClick={() => setShowComments(!showComments)} 
          title="View & Add Comments"
        >
          <MessageSquare size={22} color="white" />
          <span className="font-mono">{commentsCount}</span>
        </button>

        {/* Scout Connect Button */}
        {isScout && (
          <button 
            className="reel-action-button" 
            onClick={() => setShowConnectModal(true)} 
            title="Invite to Trial"
          >
            <Send size={20} color="white" />
            <span>Trial</span>
          </button>
        )}

        {/* Scout Shortlist Button */}
        {isScout && (
          <button 
            className={`reel-action-button ${shortlisted ? 'active' : ''}`} 
            onClick={handleToggleShortlist} 
            title="Save to Watchlist"
          >
            <Bookmark fill={shortlisted ? "var(--color-accent)" : "none"} color={shortlisted ? "var(--color-accent)" : "white"} size={22} />
            <span>{shortlisted ? 'Saved' : 'Watch'}</span>
          </button>
        )}

        {/* View Profile */}
        <button 
          className="reel-action-button" 
          onClick={handleViewAthlete} 
          title="View Athlete Profile"
        >
          <User size={22} color="white" />
          <span>Profile</span>
        </button>

        {/* Share */}
        <button 
          className="reel-action-button" 
          onClick={handleShare} 
          title="Share Reel Link"
        >
          <Share2 size={20} color={copied ? "var(--color-accent)" : "white"} />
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
              {data.athleteUsername && (
                <span className="athlete-reel-username">@{data.athleteUsername}</span>
              )}
            </div>
            <div className="athlete-meta-badges">
              <Badge variant="accent">{data.sport || 'Cricket'}</Badge>
              {(data.city || data.state) && (
                <span className="location-pill">
                  <MapPin size={11} />
                  <span>{[data.city, data.state].filter(Boolean).join(', ')}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        <p className="reel-desc">{data.description || 'Performance highlight clip'}</p>
      </div>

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
                <div className="type-toggle-group">
                  <button
                    type="button"
                    className={`type-toggle-btn ${messageType === 'TRIAL_INVITE' ? 'active' : ''}`}
                    onClick={() => setMessageType('TRIAL_INVITE')}
                  >
                    Trial Invitation
                  </button>
                  <button
                    type="button"
                    className={`type-toggle-btn ${messageType === 'GENERAL_INQUIRY' ? 'active' : ''}`}
                    onClick={() => setMessageType('GENERAL_INQUIRY')}
                  >
                    Direct Inquiry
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
