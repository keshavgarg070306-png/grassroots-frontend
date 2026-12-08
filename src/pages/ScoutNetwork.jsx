import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, Check, X, MessageSquare, User, 
  Clock, AlertCircle, RefreshCw, Eye
} from 'lucide-react';
import AthleteLayout from '../components/AthleteLayout';
import { connectionService, scoutService } from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import { Button, Badge } from '../components/ui';

export default function ScoutNetwork() {
  const navigate = useNavigate();
  const { notifications } = useNotifications();
  const [connections, setConnections] = useState([]);
  const [shortlists, setShortlists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('requests'); // 'requests' | 'connected' | 'watchlists'
  const [actionLoading, setActionLoading] = useState(null);

  const fetchData = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const [connRes, shortRes] = await Promise.allSettled([
        connectionService.getMyConnections(),
        scoutService.getScoutsWhoShortlisted()
      ]);

      if (connRes.status === 'fulfilled') {
        setConnections(connRes.value.data || []);
      }
      if (shortRes.status === 'fulfilled') {
        setShortlists(shortRes.value.data || []);
      }
    } catch (err) {
      console.error('Failed to load scout network data:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Refresh live when a new connection request notification arrives over WebSocket
  useEffect(() => {
    if (notifications.length > 0) {
      fetchData(true);
    }
  }, [notifications.length]);

  const handleRespond = async (connectionId, action) => {
    try {
      setActionLoading(connectionId);
      const { data } = await connectionService.respond(connectionId, action);
      setConnections(prev => prev.map(c => c.id === connectionId ? data : c));
      if (action === 'ACCEPT' && data.conversationId) {
        navigate(`/athlete/messages?conversationId=${data.conversationId}`);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update connection.');
    } finally {
      setActionLoading(null);
    }
  };

  const pendingRequests = connections.filter(c => c.status === 'PENDING');
  const acceptedConnections = connections.filter(c => c.status === 'ACCEPTED');

  return (
    <AthleteLayout>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1.5rem 1rem 3rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--color-rule)', paddingBottom: '1.25rem' }}>
          <div>
            <h1 style={{
              fontFamily: 'var(--font-heading, "Saira Condensed", sans-serif)',
              fontSize: '2.25rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.03em',
              color: 'var(--color-ink, #f0f2f5)',
              margin: '0 0 0.25rem 0',
              lineHeight: 1
            }}>
              Scout Network
            </h1>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--color-ink-muted, #8b92a5)' }}>
              Manage recruitment inquiries from verified scouts, club directors, and academy talent managers.
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/athlete/profile')}
          >
            <User size={14} />
            <span>My Portfolio</span>
          </Button>
        </div>

        {/* Tab Navigation */}
        <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--color-rule)', paddingBottom: '0.5rem' }}>
          <button 
            type="button"
            className={`btn-tab-pill ${activeTab === 'requests' ? 'active' : ''}`}
            onClick={() => setActiveTab('requests')}
            style={{
              padding: '0.6rem 1.25rem',
              borderRadius: 'var(--radius-base, 4px)',
              border: '1px solid',
              borderColor: activeTab === 'requests' ? 'var(--color-accent)' : 'transparent',
              background: activeTab === 'requests' ? 'var(--color-accent)' : 'transparent',
              color: activeTab === 'requests' ? 'var(--color-ink-inverted)' : 'var(--color-ink-muted)',
              fontFamily: 'var(--font-heading, "Saira Condensed", sans-serif)',
              fontWeight: 700,
              fontSize: '1rem',
              letterSpacing: '0.03em',
              textTransform: 'uppercase',
              cursor: 'pointer'
            }}
          >
            Connection Requests ({pendingRequests.length})
          </button>
          <button 
            type="button"
            className={`btn-tab-pill ${activeTab === 'connected' ? 'active' : ''}`}
            onClick={() => setActiveTab('connected')}
            style={{
              padding: '0.6rem 1.25rem',
              borderRadius: 'var(--radius-base, 4px)',
              border: '1px solid',
              borderColor: activeTab === 'connected' ? 'var(--color-accent)' : 'transparent',
              background: activeTab === 'connected' ? 'var(--color-accent)' : 'transparent',
              color: activeTab === 'connected' ? 'var(--color-ink-inverted)' : 'var(--color-ink-muted)',
              fontFamily: 'var(--font-heading, "Saira Condensed", sans-serif)',
              fontWeight: 700,
              fontSize: '1rem',
              letterSpacing: '0.03em',
              textTransform: 'uppercase',
              cursor: 'pointer'
            }}
          >
            Connected Scouts ({acceptedConnections.length})
          </button>
          <button 
            type="button"
            className={`btn-tab-pill ${activeTab === 'watchlists' ? 'active' : ''}`}
            onClick={() => setActiveTab('watchlists')}
            style={{
              padding: '0.6rem 1.25rem',
              borderRadius: 'var(--radius-base, 4px)',
              border: '1px solid',
              borderColor: activeTab === 'watchlists' ? 'var(--color-accent)' : 'transparent',
              background: activeTab === 'watchlists' ? 'var(--color-accent)' : 'transparent',
              color: activeTab === 'watchlists' ? 'var(--color-ink-inverted)' : 'var(--color-ink-muted)',
              fontFamily: 'var(--font-heading, "Saira Condensed", sans-serif)',
              fontWeight: 700,
              fontSize: '1rem',
              letterSpacing: '0.03em',
              textTransform: 'uppercase',
              cursor: 'pointer'
            }}
          >
            Watchlists ({shortlists.length})
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '5rem 1rem', color: 'var(--color-ink-muted)' }}>
            <RefreshCw size={32} className="spin" style={{ margin: '0 auto 1rem', color: 'var(--color-accent)' }} />
            <p>Loading scout network...</p>
          </div>
        ) : (
          <div>
            {/* Tab 1: Requests */}
            {activeTab === 'requests' && (
              pendingRequests.length === 0 ? (
                <div style={{
                  background: 'var(--color-paper-2)',
                  border: '1px solid var(--color-rule)',
                  borderRadius: 'var(--radius-base, 4px)',
                  padding: '4rem 1.5rem',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.75rem'
                }}>
                  <ShieldCheck size={48} style={{ opacity: 0.35, color: 'var(--color-accent)' }} />
                  <h3 style={{ margin: 0, color: 'var(--color-ink)' }}>No Pending Scout Connection Requests</h3>
                  <p style={{ margin: 0, color: 'var(--color-ink-muted)', maxWidth: '440px', fontSize: '0.9rem' }}>
                    When talent scouts discover your performance clips and invite you to connect or trial, their requests will appear here.
                  </p>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.25rem' }}>
                  {pendingRequests.map(req => (
                    <div
                      key={req.id}
                      style={{
                        background: 'var(--color-paper-2)',
                        border: '1px solid var(--color-rule)',
                        borderRadius: 'var(--radius-base, 4px)',
                        padding: '1.5rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '1rem'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                        <div style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: 'var(--radius-base, 4px)',
                          background: 'var(--color-paper-3)',
                          border: '1px solid var(--color-rule)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontFamily: 'var(--font-heading, "Saira Condensed", sans-serif)',
                          fontSize: '1.25rem',
                          fontWeight: 800,
                          color: 'var(--color-accent)'
                        }}>
                          {req.scoutName ? req.scoutName.charAt(0).toUpperCase() : 'S'}
                        </div>
                        <div>
                          <h4 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--color-ink)', fontWeight: 700 }}>
                            {req.scoutName}
                          </h4>
                          <span style={{ fontSize: '0.78rem', color: 'var(--color-ink-muted)' }}>
                            @{req.scoutUsername || 'scout'} • Talent Scout
                          </span>
                        </div>
                      </div>

                      {req.notes && (
                        <div style={{
                          background: 'var(--color-paper-1)',
                          padding: '0.75rem 1rem',
                          borderRadius: 'var(--radius-base, 4px)',
                          border: '1px solid var(--color-rule)',
                          fontSize: '0.85rem',
                          color: 'var(--color-ink-muted)',
                          lineHeight: '1.4',
                          fontStyle: 'italic'
                        }}>
                          "{req.notes}"
                        </div>
                      )}

                      <div style={{ display: 'flex', gap: '0.75rem', marginTop: 'auto', paddingTop: '0.5rem', borderTop: '1px solid var(--color-rule)' }}>
                        <Button
                          variant="primary"
                          size="sm"
                          style={{ flex: 1 }}
                          onClick={() => handleRespond(req.id, 'ACCEPT')}
                          disabled={actionLoading === req.id}
                        >
                          <Check size={14} />
                          <span>Accept & Chat</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRespond(req.id, 'REJECT')}
                          disabled={actionLoading === req.id}
                        >
                          <X size={14} />
                          <span>Decline</span>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}

            {/* Tab 2: Accepted Connections */}
            {activeTab === 'connected' && (
              acceptedConnections.length === 0 ? (
                <div style={{
                  background: 'var(--color-paper-2)',
                  border: '1px solid var(--color-rule)',
                  borderRadius: 'var(--radius-base, 4px)',
                  padding: '4rem 1.5rem',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.75rem'
                }}>
                  <MessageSquare size={48} style={{ opacity: 0.35, color: 'var(--color-accent)' }} />
                  <h3 style={{ margin: 0, color: 'var(--color-ink)' }}>No Connected Scouts Yet</h3>
                  <p style={{ margin: 0, color: 'var(--color-ink-muted)', maxWidth: '440px', fontSize: '0.9rem' }}>
                    Accepted connections allow you to message scouts directly regarding academy trials, team tryouts, and recruitment.
                  </p>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.25rem' }}>
                  {acceptedConnections.map(c => (
                    <div
                      key={c.id}
                      style={{
                        background: 'var(--color-paper-2)',
                        border: '1px solid var(--color-rule)',
                        borderRadius: 'var(--radius-base, 4px)',
                        padding: '1.5rem',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '1rem'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                        <div style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: 'var(--radius-base, 4px)',
                          background: 'var(--color-paper-3)',
                          border: '1px solid var(--color-rule)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontFamily: 'var(--font-heading, "Saira Condensed", sans-serif)',
                          fontSize: '1.25rem',
                          fontWeight: 800,
                          color: 'var(--color-accent)'
                        }}>
                          {c.scoutName ? c.scoutName.charAt(0).toUpperCase() : 'S'}
                        </div>
                        <div>
                          <h4 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--color-ink)', fontWeight: 700 }}>
                            {c.scoutName}
                          </h4>
                          <span style={{ fontSize: '0.78rem', color: 'var(--color-ink-muted)' }}>
                            @{c.scoutUsername || 'scout'}
                          </span>
                        </div>
                      </div>

                      <div style={{ borderTop: '1px solid var(--color-rule)', paddingTop: '0.75rem' }}>
                        {c.conversationId ? (
                          <Button
                            variant="primary"
                            size="sm"
                            style={{ width: '100%' }}
                            onClick={() => navigate(`/athlete/messages?conversationId=${c.conversationId}`)}
                          >
                            <MessageSquare size={14} />
                            <span>Open Conversation</span>
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            style={{ width: '100%' }}
                            onClick={() => navigate('/athlete/messages')}
                          >
                            <MessageSquare size={14} />
                            <span>Go to Messages</span>
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}

            {/* Tab 3: Watchlists */}
            {activeTab === 'watchlists' && (
              shortlists.length === 0 ? (
                <div style={{
                  background: 'var(--color-paper-2)',
                  border: '1px solid var(--color-rule)',
                  borderRadius: 'var(--radius-base, 4px)',
                  padding: '4rem 1.5rem',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.75rem'
                }}>
                  <Eye size={48} style={{ opacity: 0.35, color: 'var(--color-accent)' }} />
                  <h3 style={{ margin: 0, color: 'var(--color-ink)' }}>No Scouts Watching Profile Yet</h3>
                  <p style={{ margin: 0, color: 'var(--color-ink-muted)', maxWidth: '440px', fontSize: '0.9rem' }}>
                    Post your best match reels to the Talent Feed to attract scouts to add you to their private watchlists.
                  </p>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
                  {shortlists.map((s, idx) => (
                    <div
                      key={idx}
                      style={{
                        background: 'var(--color-paper-2)',
                        border: '1px solid var(--color-rule)',
                        borderRadius: 'var(--radius-base, 4px)',
                        padding: '1rem 1.25rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.85rem'
                      }}
                    >
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: 'var(--radius-base, 4px)',
                        background: 'var(--color-paper-3)',
                        border: '1px solid var(--color-rule)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: 'var(--font-heading, "Saira Condensed", sans-serif)',
                        fontSize: '1.15rem',
                        fontWeight: 800,
                        color: 'var(--color-accent)'
                      }}>
                        {s.name ? s.name.charAt(0).toUpperCase() : 'S'}
                      </div>
                      <div style={{ flex: 1 }}>
                        <h4 style={{ margin: 0, fontSize: '0.95rem', color: 'var(--color-ink)', fontWeight: 700 }}>
                          {s.name}
                        </h4>
                        <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--color-ink-muted)' }}>
                          {s.organization || 'Talent Scout'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}
          </div>
        )}

      </div>
    </AthleteLayout>
  );
}
