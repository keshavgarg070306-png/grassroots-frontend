import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, Trash2, Eye, Shield, AlertCircle, 
  RefreshCw, Download, MessageSquare, CheckCircle2, Clock, XCircle 
} from 'lucide-react';
import ScoutLayout from '../components/ScoutLayout';
import { scoutService, connectionService } from '../services/api';
import { Button, Card, Badge } from '../components/ui';

export default function Prospects() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('connections'); // 'connections' | 'watchlist'
  const [shortlist, setShortlist] = useState([]);
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [shortRes, connRes] = await Promise.allSettled([
        scoutService.getShortlist(),
        connectionService.getMyConnections()
      ]);

      if (shortRes.status === 'fulfilled') {
        setShortlist(shortRes.value.data || []);
      }
      if (connRes.status === 'fulfilled') {
        setConnections(connRes.value.data || []);
      }
    } catch (err) {
      setError("Failed to retrieve talent pipeline. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRemove = async (athleteId) => {
    try {
      await scoutService.removeShortlist(athleteId);
      setShortlist(prev => prev.filter(item => item.athleteId !== athleteId));
    } catch (err) {
      alert('Failed to remove athlete from watchlist.');
    }
  };

  const handleExportPdf = async () => {
    try {
      setExporting(true);
      const response = await scoutService.exportShortlistPdf();
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `scout_watchlist_${Date.now()}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('PDF generation failed.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <ScoutLayout>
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
              Watchlist & Connections
            </h1>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--color-ink-muted, #8b92a5)' }}>
              Manage connection requests sent to prospects and track saved athlete profiles.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {activeTab === 'watchlist' && shortlist.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportPdf}
                disabled={exporting}
              >
                <Download size={15} />
                <span>{exporting ? 'Generating...' : 'Export Watchlist PDF'}</span>
              </Button>
            )}
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/scout/dashboard')}
            >
              <span>Explore Talent Map</span>
            </Button>
          </div>
        </div>

        {/* Tab Pills */}
        <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--color-rule)', paddingBottom: '0.5rem' }}>
          <button
            type="button"
            onClick={() => setActiveTab('connections')}
            style={{
              padding: '0.6rem 1.25rem',
              borderRadius: 'var(--radius-base, 4px)',
              border: '1px solid',
              borderColor: activeTab === 'connections' ? 'var(--color-accent)' : 'transparent',
              background: activeTab === 'connections' ? 'var(--color-accent)' : 'transparent',
              color: activeTab === 'connections' ? 'var(--color-ink-inverted)' : 'var(--color-ink-muted)',
              fontFamily: 'var(--font-heading, "Saira Condensed", sans-serif)',
              fontWeight: 700,
              fontSize: '1rem',
              letterSpacing: '0.03em',
              textTransform: 'uppercase',
              cursor: 'pointer'
            }}
          >
            Connection Requests ({connections.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('watchlist')}
            style={{
              padding: '0.6rem 1.25rem',
              borderRadius: 'var(--radius-base, 4px)',
              border: '1px solid',
              borderColor: activeTab === 'watchlist' ? 'var(--color-accent)' : 'transparent',
              background: activeTab === 'watchlist' ? 'var(--color-accent)' : 'transparent',
              color: activeTab === 'watchlist' ? 'var(--color-ink-inverted)' : 'var(--color-ink-muted)',
              fontFamily: 'var(--font-heading, "Saira Condensed", sans-serif)',
              fontWeight: 700,
              fontSize: '1rem',
              letterSpacing: '0.03em',
              textTransform: 'uppercase',
              cursor: 'pointer'
            }}
          >
            Saved Watchlist ({shortlist.length})
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '5rem 1rem', color: 'var(--color-ink-muted)' }}>
            <RefreshCw size={32} className="spin" style={{ margin: '0 auto 1rem', color: 'var(--color-accent)' }} />
            <p>Loading prospects...</p>
          </div>
        ) : error ? (
          <div style={{
            background: 'var(--color-paper-2)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            borderRadius: 'var(--radius-base, 4px)',
            padding: '2.5rem',
            textAlign: 'center'
          }}>
            <AlertCircle size={40} color="#ef4444" style={{ margin: '0 auto 1rem' }} />
            <h3 style={{ margin: '0 0 0.5rem', color: 'var(--color-ink)' }}>Unable to Load Pipeline</h3>
            <p style={{ color: 'var(--color-ink-muted)', margin: '0 0 1.5rem' }}>{error}</p>
            <Button variant="primary" size="sm" onClick={fetchData}>
              Retry
            </Button>
          </div>
        ) : activeTab === 'connections' ? (
          connections.length === 0 ? (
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
              <Users size={48} style={{ opacity: 0.35, color: 'var(--color-accent)' }} />
              <h3 style={{ margin: 0, color: 'var(--color-ink)' }}>No Connection Requests Sent</h3>
              <p style={{ margin: '0 0 1rem', color: 'var(--color-ink-muted)', maxWidth: '440px', fontSize: '0.9rem' }}>
                Explore emerging talent on the Discovery Map and send connection requests to start direct messaging with athletes.
              </p>
              <Button variant="primary" size="sm" onClick={() => navigate('/scout/dashboard')}>
                Discover Athletes
              </Button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
              {connections.map((c) => (
                <div key={c.id} style={{
                  background: 'var(--color-paper-2)',
                  border: '1px solid var(--color-rule)',
                  borderRadius: 'var(--radius-base, 4px)',
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '1rem'
                }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                      {c.status === 'ACCEPTED' ? (
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          background: 'rgba(34, 197, 94, 0.12)',
                          color: '#22c55e',
                          border: '1px solid rgba(34, 197, 94, 0.3)',
                          padding: '0.2rem 0.6rem',
                          borderRadius: 'var(--radius-base, 4px)',
                          fontSize: '0.75rem',
                          fontWeight: 700
                        }}>
                          <CheckCircle2 size={13} /> ACCEPTED
                        </span>
                      ) : c.status === 'PENDING' ? (
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          background: 'rgba(234, 179, 8, 0.12)',
                          color: '#eab308',
                          border: '1px solid rgba(234, 179, 8, 0.3)',
                          padding: '0.2rem 0.6rem',
                          borderRadius: 'var(--radius-base, 4px)',
                          fontSize: '0.75rem',
                          fontWeight: 700
                        }}>
                          <Clock size={13} /> PENDING
                        </span>
                      ) : (
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          background: 'rgba(239, 68, 68, 0.12)',
                          color: '#ef4444',
                          border: '1px solid rgba(239, 68, 68, 0.3)',
                          padding: '0.2rem 0.6rem',
                          borderRadius: 'var(--radius-base, 4px)',
                          fontSize: '0.75rem',
                          fontWeight: 700
                        }}>
                          <XCircle size={13} /> DECLINED
                        </span>
                      )}

                      <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--color-ink-muted)' }}>
                        {new Date(c.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h3 style={{
                      fontFamily: 'var(--font-heading, "Saira Condensed", sans-serif)',
                      fontSize: '1.4rem',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      color: 'var(--color-ink)',
                      margin: '0 0 0.2rem 0'
                    }}>
                      {c.athleteName}
                    </h3>
                    <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.8rem', color: 'var(--color-accent)' }}>
                      @{c.athleteUsername || 'athlete'}
                    </p>

                    {c.notes && (
                      <p style={{
                        margin: 0,
                        fontSize: '0.85rem',
                        color: 'var(--color-ink-muted)',
                        background: 'var(--color-paper-1)',
                        padding: '0.75rem',
                        borderRadius: 'var(--radius-base, 4px)',
                        border: '1px solid var(--color-rule)',
                        fontStyle: 'italic'
                      }}>
                        "{c.notes}"
                      </p>
                    )}
                  </div>

                  <div style={{ borderTop: '1px solid var(--color-rule)', paddingTop: '0.75rem' }}>
                    {c.status === 'ACCEPTED' && c.conversationId ? (
                      <Button
                        variant="primary"
                        size="sm"
                        style={{ width: '100%' }}
                        onClick={() => navigate(`/scout/messages?conversationId=${c.conversationId}`)}
                      >
                        <MessageSquare size={14} />
                        <span>Direct Message</span>
                      </Button>
                    ) : c.status === 'PENDING' ? (
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--color-ink-muted)', fontStyle: 'italic' }}>
                          Awaiting athlete acceptance
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={async () => {
                            try {
                              await connectionService.cancelRequest(c.id);
                              setConnections(prev => prev.filter(item => item.id !== c.id));
                            } catch (err) {
                              alert(err.response?.data?.message || 'Failed to withdraw request.');
                            }
                          }}
                        >
                          <span>Withdraw</span>
                        </Button>
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.8rem', color: 'var(--color-ink-muted)', fontStyle: 'italic' }}>
                        Connection closed
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : shortlist.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
            {shortlist.map((item) => (
              <div key={item.shortlistId} style={{
                background: 'var(--color-paper-2)',
                border: '1px solid var(--color-rule)',
                borderRadius: 'var(--radius-base, 4px)',
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '1rem'
              }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <Badge variant="accent">{item.sport || 'Athlete'}</Badge>
                    <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--color-ink-muted)' }}>
                      ID: #{item.athleteId}
                    </span>
                  </div>

                  <h3 style={{
                    fontFamily: 'var(--font-heading, "Saira Condensed", sans-serif)',
                    fontSize: '1.4rem',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    color: 'var(--color-ink)',
                    margin: '0 0 0.25rem 0'
                  }}>
                    {item.athleteName}
                  </h3>
                  <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.85rem', color: 'var(--color-ink-muted)' }}>
                    {[item.city, item.state].filter(Boolean).join(', ') || 'India'}
                  </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', borderTop: '1px solid var(--color-rule)', paddingTop: '0.75rem' }}>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleRemove(item.athleteId)}
                  >
                    <Trash2 size={14} />
                    <span>Remove</span>
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => navigate(`/scout/athlete/${item.athleteId}`)}
                  >
                    <Eye size={14} />
                    <span>View Profile</span>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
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
            <Users size={48} style={{ opacity: 0.35, color: 'var(--color-accent)' }} />
            <h3 style={{ margin: 0, color: 'var(--color-ink)' }}>No Athletes in Watchlist</h3>
            <p style={{ margin: '0 0 1rem', color: 'var(--color-ink-muted)', maxWidth: '440px', fontSize: '0.9rem' }}>
              Add promising athletes to your private watchlist from the Discovery feed or Talent Map.
            </p>
            <Button variant="primary" size="sm" onClick={() => navigate('/scout/dashboard')}>
              Browse Athletes
            </Button>
          </div>
        )}
      </div>
    </ScoutLayout>
  );
}
