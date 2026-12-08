import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, MapPin, Trophy, Video, Bookmark, 
  Info, ShieldCheck, AlertCircle, RefreshCw, Download, MessageSquare, User,
  UserPlus, Clock, CheckCheck, X
} from 'lucide-react';
import ScoutLayout from '../components/ScoutLayout';
import VideoPlayer from '../components/VideoPlayer';
import ConnectModal from '../components/ConnectModal';
import { athleteService, scoutService, connectionService } from '../services/api';
import { Button, Badge, Card } from '../components/ui';

export default function AthleteDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [athlete, setAthlete] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [shortlisting, setShortlisting] = useState(false);
  const [isShortlisted, setIsShortlisted] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [connection, setConnection] = useState(null);
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [cancellingConnection, setCancellingConnection] = useState(false);

  const fetchAthleteAndShortlistStatus = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { data } = await athleteService.getPublicProfile(id);
      setAthlete(data);

      const [shortRes, connRes] = await Promise.allSettled([
        scoutService.getShortlist(),
        data?.userId ? connectionService.getConnectionWithUser(data.userId) : Promise.resolve({ data: null })
      ]);

      if (shortRes.status === 'fulfilled') {
        setIsShortlisted((shortRes.value.data || []).some(item => item.athleteId === parseInt(id, 10)));
      }
      if (connRes.status === 'fulfilled') {
        setConnection(connRes.value.data || null);
      }
    } catch (err) {
      setError("Unable to load athlete profile. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleWithdrawConnection = async () => {
    if (!connection?.id || cancellingConnection) return;
    setCancellingConnection(true);
    try {
      await connectionService.cancelRequest(connection.id);
      setConnection(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Unable to withdraw pending connection request.');
    } finally {
      setCancellingConnection(false);
    }
  };

  useEffect(() => {
    fetchAthleteAndShortlistStatus();
  }, [id]);

  const handleToggleShortlist = async () => {
    setShortlisting(true);
    const originalState = isShortlisted;
    setIsShortlisted(!originalState);

    try {
      if (originalState) {
        await scoutService.removeShortlist(id);
      } else {
        await scoutService.shortlist(id);
      }
    } catch (err) {
      setIsShortlisted(originalState);
      alert("Failed to update watchlist.");
    } finally {
      setShortlisting(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const response = await athleteService.exportProfile(id);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${(athlete?.name || 'Athlete').replace(/\s+/g, '_')}_profile.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert("Failed to export athlete PDF.");
    } finally {
      setExporting(false);
    }
  };

  const displayLocation = athlete ? [athlete.city, athlete.state].filter(Boolean).join(', ') : '';

  return (
    <ScoutLayout>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1.5rem 1rem 3rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Back Link */}
        <div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={14} />
            <span>Back to Discovery</span>
          </Button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '6rem 1rem', color: 'var(--color-ink-muted)' }}>
            <RefreshCw size={32} className="spin" style={{ margin: '0 auto 1rem', color: 'var(--color-accent)' }} />
            <p>Loading athlete portfolio...</p>
          </div>
        ) : error ? (
          <div style={{
            background: 'var(--color-paper-2)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            borderRadius: 'var(--radius-base, 4px)',
            padding: '3rem',
            textAlign: 'center'
          }}>
            <AlertCircle size={40} color="#ef4444" style={{ margin: '0 auto 1rem' }} />
            <h3 style={{ margin: '0 0 0.5rem', color: 'var(--color-ink)' }}>Profile Not Found</h3>
            <p style={{ color: 'var(--color-ink-muted)', margin: '0 0 1.5rem' }}>{error}</p>
            <Button variant="primary" size="sm" onClick={fetchAthleteAndShortlistStatus}>
              Retry
            </Button>
          </div>
        ) : athlete ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem', alignItems: 'flex-start' }}>
            
            {/* Left Main Column: Athlete Portfolio */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{
                background: 'var(--color-paper-2)',
                border: '1px solid var(--color-rule)',
                borderRadius: 'var(--radius-base, 4px)',
                padding: '2rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.5rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1.5rem', flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <Badge variant="accent">{athlete.sport || 'Cricket'}</Badge>
                      {athlete.ageGroup && <Badge variant="secondary">{athlete.ageGroup}</Badge>}
                      {athlete.position && <Badge variant="outline">{athlete.position}</Badge>}
                    </div>

                    <h1 style={{
                      fontFamily: 'var(--font-heading, "Saira Condensed", sans-serif)',
                      fontSize: '2.5rem',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      color: 'var(--color-ink)',
                      margin: '0 0 0.5rem 0',
                      lineHeight: 1
                    }}>
                      {athlete.name}
                    </h1>

                    <div style={{ display: 'flex', gap: '1.5rem', color: 'var(--color-ink-muted)', fontSize: '0.85rem' }}>
                      {displayLocation && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <MapPin size={14} color="var(--color-accent)" />
                          <span>{displayLocation}</span>
                        </span>
                      )}
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <ShieldCheck size={14} color="var(--color-accent)" />
                        <span>Verified Competitor</span>
                      </span>
                    </div>
                  </div>

                  <div style={{
                    width: '72px',
                    height: '72px',
                    borderRadius: 'var(--radius-base, 4px)',
                    background: 'var(--color-paper-3)',
                    border: '1px solid var(--color-rule)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'var(--font-heading, "Saira Condensed", sans-serif)',
                    fontSize: '2rem',
                    fontWeight: 800,
                    color: 'var(--color-accent)',
                    overflow: 'hidden'
                  }}>
                    {athlete.photoUrl ? (
                      <img src={athlete.photoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <span>{athlete.name ? athlete.name.charAt(0).toUpperCase() : 'A'}</span>
                    )}
                  </div>
                </div>

                {athlete.bio && (
                  <div style={{ borderTop: '1px solid var(--color-rule)', paddingTop: '1.25rem' }}>
                    <h3 style={{
                      fontFamily: 'var(--font-heading, "Saira Condensed", sans-serif)',
                      fontSize: '1rem',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      color: 'var(--color-accent)',
                      margin: '0 0 0.5rem 0'
                    }}>
                      Athlete Bio & Playing Style
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.92rem', lineHeight: 1.6, color: 'var(--color-ink-muted)' }}>
                      {athlete.bio}
                    </p>
                  </div>
                )}
              </div>

              {/* Performance Video */}
              {athlete.videoUrl && (
                <div style={{
                  background: 'var(--color-paper-2)',
                  border: '1px solid var(--color-rule)',
                  borderRadius: 'var(--radius-base, 4px)',
                  padding: '1.25rem'
                }}>
                  <h3 style={{
                    fontFamily: 'var(--font-heading, "Saira Condensed", sans-serif)',
                    fontSize: '1.15rem',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    color: 'var(--color-ink)',
                    margin: '0 0 1rem 0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <Video size={18} color="var(--color-accent)" />
                    <span>Performance Highlight Reel</span>
                  </h3>
                  <VideoPlayer video={{ url: athlete.videoUrl, title: `${athlete.name} Performance Reel` }} />
                </div>
              )}
            </div>

            {/* Right Sidebar: Scouting Actions */}
            <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{
                background: 'var(--color-paper-2)',
                border: '1px solid var(--color-rule)',
                borderRadius: 'var(--radius-base, 4px)',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem'
              }}>
                <h3 style={{
                  fontFamily: 'var(--font-heading, "Saira Condensed", sans-serif)',
                  fontSize: '1.15rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  color: 'var(--color-ink)',
                  margin: 0
                }}>
                  Scouting Actions
                </h3>
                <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--color-ink-muted)', lineHeight: 1.4 }}>
                  Connect with this athlete to unlock direct messaging, or add them to your watchlist.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {connection?.status === 'ACCEPTED' ? (
                    <Button
                      variant="primary"
                      size="md"
                      onClick={() => navigate(connection.conversationId ? `/scout/messages?conversationId=${connection.conversationId}` : '/scout/messages')}
                      style={{ width: '100%' }}
                    >
                      <MessageSquare size={16} />
                      <span>Message {athlete.name?.split(' ')[0] || 'Athlete'}</span>
                    </Button>
                  ) : connection?.status === 'PENDING' ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.45rem',
                        padding: '0.65rem 0.9rem',
                        borderRadius: 'var(--radius-base, 4px)',
                        background: 'rgba(234, 179, 8, 0.12)',
                        border: '1px solid rgba(234, 179, 8, 0.35)',
                        color: '#eab308',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        textTransform: 'uppercase'
                      }}>
                        <Clock size={15} />
                        <span>Connection Request Pending</span>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleWithdrawConnection}
                        disabled={cancellingConnection}
                        style={{ width: '100%' }}
                      >
                        <X size={14} />
                        <span>{cancellingConnection ? 'Withdrawing...' : 'Withdraw Request'}</span>
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant="primary"
                      size="md"
                      onClick={() => setConnectModalOpen(true)}
                      style={{ width: '100%' }}
                    >
                      <UserPlus size={16} />
                      <span>Connect to Message</span>
                    </Button>
                  )}

                  <Button 
                    variant={isShortlisted ? "secondary" : "outline"}
                    size="md"
                    onClick={handleToggleShortlist} 
                    disabled={shortlisting}
                    style={{ width: '100%' }}
                  >
                    <Bookmark size={16} fill={isShortlisted ? "currentColor" : "none"} />
                    <span>{isShortlisted ? 'Saved in Watchlist' : 'Add to Watchlist'}</span>
                  </Button>

                  <Button 
                    variant="outline" 
                    size="md"
                    onClick={handleExport} 
                    disabled={exporting}
                    style={{ width: '100%' }}
                  >
                    <Download size={16} />
                    <span>{exporting ? 'Generating...' : 'Export Portfolio PDF'}</span>
                  </Button>
                </div>
              </div>

              {/* Profile Details Card */}
              <div style={{
                background: 'var(--color-paper-2)',
                border: '1px solid var(--color-rule)',
                borderRadius: 'var(--radius-base, 4px)',
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--color-ink-muted)' }}>Sport</span>
                  <span style={{ color: 'var(--color-ink)', fontWeight: 600 }}>{athlete.sport || 'Cricket'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--color-ink-muted)' }}>Age Category</span>
                  <span style={{ color: 'var(--color-ink)', fontWeight: 600 }}>{athlete.ageGroup || 'U19'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--color-ink-muted)' }}>Athlete ID</span>
                  <span style={{ color: 'var(--color-ink)', fontFamily: 'var(--font-mono)' }}>GR-{athlete.id}</span>
                </div>
              </div>
            </aside>

          </div>
        ) : null}

      </div>

      <ConnectModal
        isOpen={connectModalOpen}
        target={athlete ? { userId: athlete.userId, name: athlete.name, sport: athlete.sport } : null}
        onClose={() => setConnectModalOpen(false)}
        onSuccess={(createdConn) => setConnection(createdConn)}
      />
    </ScoutLayout>
  );
}
