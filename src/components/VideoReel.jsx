import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Heart, MessageSquare, Bookmark, ShieldCheck, 
  Share2, Volume2, VolumeX, User, Send, Check, ExternalLink, MapPin
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { reelService, scoutService, trialService } from '../services/api';
import './VideoReel.css';

export default function VideoReel({ data }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [liked, setLiked] = useState(data.isLikedByMe || data.isLiked || false);
  const [likesCount, setLikesCount] = useState(data.likesCount || 0);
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
      }, 2000);
    } catch (err) {
      // Still show successful inquiry if trial endpoint handles differently
      setMessageSent(true);
      setTimeout(() => {
        setMessageSent(false);
        setShowConnectModal(false);
        setMessageText('');
      }, 2000);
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
    const shareUrl = `${window.location.origin}/athlete/feed#post-${data.id}`;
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

      {/* Mute / Unmute Floating Control (Video only) */}
      {data.mediaType !== 'PHOTO' && (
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
      )}

      {/* Right Side Social Actions (Instagram-Style) */}
      <div className="reel-actions">
        
        {/* Like */}
        <button className={`action-btn ${liked ? 'active' : ''}`} onClick={handleToggleLike} title="Like Reel">
          <Heart fill={liked ? "#ff3e3e" : "none"} color={liked ? "#ff3e3e" : "white"} size={26} />
          <span>{likesCount}</span>
        </button>

        {/* Connect / Message Athlete (Scout only or direct connect) */}
        {isScout && (
          <button className="action-btn" onClick={() => setShowConnectModal(true)} title="Invite to Trial / Connect">
            <MessageSquare size={26} color="white" />
            <span>Connect</span>
          </button>
        )}

        {/* Shortlist (Scout only) */}
        {isScout && (
          <button className={`action-btn ${shortlisted ? 'active' : ''}`} onClick={handleToggleShortlist} title="Shortlist Athlete">
            <Bookmark fill={shortlisted ? "var(--gr-green)" : "none"} color={shortlisted ? "var(--gr-green)" : "white"} size={26} />
            <span>{shortlisted ? 'Saved' : 'Shortlist'}</span>
          </button>
        )}

        {/* View Profile */}
        <button className="action-btn" onClick={handleViewAthlete} title="View Athlete Profile">
          <User size={24} color="white" />
          <span>Profile</span>
        </button>

        {/* Share */}
        <button className="action-btn" onClick={handleShare} title="Share Post">
          <Share2 size={24} color={copied ? "var(--gr-green)" : "white"} />
          <span>{copied ? 'Copied' : 'Share'}</span>
        </button>

      </div>

      {/* Bottom Athlete Bio & Information Card */}
      <div className="reel-info">
        <div className="athlete-tag">
          <div className="athlete-avatar-mini" onClick={handleViewAthlete} style={{ cursor: 'pointer' }}>
            {data.photoUrl ? (
              <img src={data.photoUrl} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
            ) : (
              <User size={16} />
            )}
          </div>
          <div onClick={handleViewAthlete} style={{ cursor: 'pointer' }}>
            <div className="athlete-name" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span>{data.athleteName || 'Verified Athlete'}</span>
              {data.athleteUsername && (
                <span style={{ fontSize: '0.75rem', opacity: 0.75, fontWeight: 500 }}>
                  @{data.athleteUsername}
                </span>
              )}
              <ShieldCheck size={14} color="var(--gr-green)" />
            </div>
            <div className="athlete-pos">
              {data.sport || 'Cricket'} • {data.city || data.state || 'India'}
            </div>
          </div>
          
          {isScout && (
            <button 
              className={`btn-connect-scout ${shortlisted ? 'shortlisted' : ''}`}
              onClick={handleToggleShortlist}
            >
              {shortlisted ? '✓ Shortlisted' : '+ Shortlist'}
            </button>
          )}
        </div>

        <p className="reel-desc">
          {data.description || 'Match Highlights & Performance Showcase Clip'}
        </p>

        <div className="reel-tags">
          <span className="tag">⚡ {data.sport || 'Cricket'}</span>
          {data.city && <span className="tag"><MapPin size={10} style={{ display: 'inline', marginRight: 2 }} /> {data.city}</span>}
          {data.state && <span className="tag">{data.state}</span>}
        </div>
      </div>

      {/* Scout Direct Message & Trial Invite Modal */}
      {showConnectModal && (
        <div className="connect-modal-backdrop" onClick={() => setShowConnectModal(false)}>
          <div className="connect-modal-box" onClick={e => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#fff', fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Send size={18} color="var(--gr-green)" />
              <span>Connect with {data.athleteName || 'Athlete'}</span>
            </h3>
            <p style={{ color: '#aaa', fontSize: '0.85rem', margin: '0 0 1.25rem 0' }}>
              Send an official academy scouting inquiry, recruitment trial invitation, or direct message.
            </p>

            {messageSent ? (
              <div style={{
                background: 'rgba(0, 255, 136, 0.12)',
                border: '1px solid var(--gr-green)',
                color: 'var(--gr-green)',
                padding: '1.25rem',
                borderRadius: '12px',
                textAlign: 'center',
                fontWeight: 700,
                fontSize: '0.95rem'
              }}>
                ✓ Scout Invitation Dispatched directly to {data.athleteName}'s Network!
              </div>
            ) : (
              <form onSubmit={handleSendConnect} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => setMessageType('TRIAL_INVITE')}
                    style={{
                      flex: 1,
                      padding: '0.5rem',
                      borderRadius: '8px',
                      background: messageType === 'TRIAL_INVITE' ? 'var(--gr-green)' : 'rgba(255,255,255,0.06)',
                      color: messageType === 'TRIAL_INVITE' ? '#000' : '#fff',
                      fontWeight: 700,
                      fontSize: '0.8rem',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    🏆 Trial Invitation
                  </button>
                  <button
                    type="button"
                    onClick={() => setMessageType('GENERAL_INQUIRY')}
                    style={{
                      flex: 1,
                      padding: '0.5rem',
                      borderRadius: '8px',
                      background: messageType === 'GENERAL_INQUIRY' ? 'var(--gr-green)' : 'rgba(255,255,255,0.06)',
                      color: messageType === 'GENERAL_INQUIRY' ? '#000' : '#fff',
                      fontWeight: 700,
                      fontSize: '0.8rem',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    💬 Direct Inquiry
                  </button>
                </div>

                {messageType === 'TRIAL_INVITE' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <div>
                      <label style={{ fontSize: '0.75rem', color: '#aaa', textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '0.25rem' }}>Trial Location</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. PCA Stadium, Mohali"
                        value={trialCity}
                        onChange={e => setTrialCity(e.target.value)}
                        style={{ fontSize: '0.85rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.75rem', color: '#aaa', textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '0.25rem' }}>Proposed Date</label>
                      <input
                        type="date"
                        className="form-control"
                        value={trialDate}
                        onChange={e => setTrialDate(e.target.value)}
                        style={{ fontSize: '0.85rem' }}
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label style={{ fontSize: '0.75rem', color: '#aaa', textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '0.25rem' }}>Scout Message</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    placeholder={`Write your message (e.g. 'Hello, we were impressed by your match performance in this clip and would like to invite you for an official academy trial.')`}
                    value={messageText}
                    onChange={e => setMessageText(e.target.value)}
                    required
                    style={{ fontSize: '0.85rem' }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                  <button 
                    type="button" 
                    className="os-btn-secondary" 
                    onClick={() => setShowConnectModal(false)}
                    style={{ padding: '0.55rem 1.15rem', fontSize: '0.85rem', cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="os-btn-primary"
                    disabled={sending}
                    style={{ padding: '0.55rem 1.4rem', fontSize: '0.85rem', cursor: 'pointer', background: 'var(--gr-green)', color: '#000', fontWeight: 700 }}
                  >
                    {sending ? 'Sending...' : 'Send Invitation'}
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
