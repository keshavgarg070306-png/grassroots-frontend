import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, Check, X, MessageSquare, Sparkles, User, 
  Clock, AlertCircle, RefreshCw, ChevronRight, CheckCircle2 
} from 'lucide-react';
import AthleteLayout from '../components/AthleteLayout';
import { connectionService, scoutService } from '../services/api';
import './AthleteDashboard.css';

export default function ScoutNetwork() {
  const navigate = useNavigate();
  const [connections, setConnections] = useState([]);
  const [shortlists, setShortlists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('requests'); // 'requests', 'connected', 'watchlists'
  const [actionLoading, setActionLoading] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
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
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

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
      <div className="os-scout-network" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', paddingBottom: '3rem' }}>
        <header className="os-view-header">
          <div className="header-status">
            <div className="status-dot pulsing" />
            <span>SCOUT NETWORK // DIRECT CONNECTION & RECRUITMENT</span>
          </div>
          <h2>PROFESSIONAL SCOUT NETWORK</h2>
        </header>

        {/* Tab Navigation */}
        <div style={{ display: 'flex', gap: '0.75rem', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '1rem' }}>
          <button 
            className={`btn-filter-pill ${activeTab === 'requests' ? 'active' : ''}`}
            onClick={() => setActiveTab('requests')}
            style={{
              padding: '0.5rem 1.25rem',
              borderRadius: '20px',
              border: activeTab === 'requests' ? '1px solid #00ff88' : '1px solid rgba(255,255,255,0.1)',
              background: activeTab === 'requests' ? 'rgba(0,255,136,0.12)' : 'transparent',
              color: activeTab === 'requests' ? '#00ff88' : '#aaa',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.85rem'
            }}
          >
            Connection Requests ({pendingRequests.length})
          </button>
          <button 
            className={`btn-filter-pill ${activeTab === 'connected' ? 'active' : ''}`}
            onClick={() => setActiveTab('connected')}
            style={{
              padding: '0.5rem 1.25rem',
              borderRadius: '20px',
              border: activeTab === 'connected' ? '1px solid #00ff88' : '1px solid rgba(255,255,255,0.1)',
              background: activeTab === 'connected' ? 'rgba(0,255,136,0.12)' : 'transparent',
              color: activeTab === 'connected' ? '#00ff88' : '#aaa',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.85rem'
            }}
          >
            Accepted Scouts ({acceptedConnections.length})
          </button>
          <button 
            className={`btn-filter-pill ${activeTab === 'watchlists' ? 'active' : ''}`}
            onClick={() => setActiveTab('watchlists')}
            style={{
              padding: '0.5rem 1.25rem',
              borderRadius: '20px',
              border: activeTab === 'watchlists' ? '1px solid #00ff88' : '1px solid rgba(255,255,255,0.1)',
              background: activeTab === 'watchlists' ? 'rgba(0,255,136,0.12)' : 'transparent',
              color: activeTab === 'watchlists' ? '#00ff88' : '#aaa',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.85rem'
            }}
          >
            Watchlists ({shortlists.length})
          </button>
        </div>

        {loading ? (
          <div className="os-loader-wrap" style={{ minHeight: '300px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <RefreshCw size={28} className="spin text-[#00ff88] mb-2" />
            <span style={{ color: '#888', fontSize: '0.85rem' }}>SYNCING SCOUT DIRECTORY...</span>
          </div>
        ) : (
          <div className="os-content">
            {/* Tab 1: Requests */}
            {activeTab === 'requests' && (
              pendingRequests.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '4rem 1rem', color: '#666' }}>
                  <Shield size={42} style={{ margin: '0 auto 1rem', opacity: 0.3, color: '#00ff88' }} />
                  <p style={{ fontSize: '1rem', color: '#bbb', margin: 0 }}>No pending scout connection requests</p>
                  <p style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>When verified scouts discover your performance media and request connection, they appear here.</p>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.25rem' }}>
                  {pendingRequests.map(req => (
                    <motion.div
                      key={req.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      style={{
                        background: '#0d1017',
                        border: '1px solid rgba(0, 255, 136, 0.25)',
                        borderRadius: '16px',
                        padding: '1.5rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '1rem'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                        <div style={{
                          width: '46px',
                          height: '46px',
                          borderRadius: '12px',
                          background: 'rgba(0, 255, 136, 0.1)',
                          border: '1px solid rgba(0, 255, 136, 0.3)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#00ff88',
                          fontWeight: 700
                        }}>
                          {req.scoutName?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h4 style={{ margin: 0, fontSize: '1.05rem', color: '#fff' }}>{req.scoutName}</h4>
                          <span style={{ fontSize: '0.75rem', color: '#00ff88' }}>@{req.scoutUsername || 'scout'} • Professional Scout</span>
                        </div>
                      </div>

                      {req.notes && (
                        <div style={{
                          background: 'rgba(255,255,255,0.03)',
                          padding: '0.75rem 1rem',
                          borderRadius: '10px',
                          border: '1px solid rgba(255,255,255,0.06)',
                          fontSize: '0.85rem',
                          color: '#ccc',
                          lineHeight: '1.4'
                        }}>
                          "{req.notes}"
                        </div>
                      )}

                      <div style={{ display: 'flex', gap: '0.75rem', marginTop: 'auto' }}>
                        <button
                          onClick={() => handleRespond(req.id, 'ACCEPT')}
                          disabled={actionLoading === req.id}
                          style={{
                            flex: 1,
                            padding: '0.65rem',
                            borderRadius: '10px',
                            background: '#00ff88',
                            color: '#000',
                            border: 'none',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.4rem',
                            fontSize: '0.85rem'
                          }}
                        >
                          <Check size={16} /> Accept & Chat
                        </button>
                        <button
                          onClick={() => handleRespond(req.id, 'REJECT')}
                          disabled={actionLoading === req.id}
                          style={{
                            padding: '0.65rem 1rem',
                            borderRadius: '10px',
                            background: 'rgba(239, 68, 68, 0.12)',
                            color: '#ef4444',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.3rem',
                            fontSize: '0.85rem'
                          }}
                        >
                          <X size={16} /> Decline
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )
            )}

            {/* Tab 2: Accepted Connections */}
            {activeTab === 'connected' && (
              acceptedConnections.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '4rem 1rem', color: '#666' }}>
                  <MessageSquare size={42} style={{ margin: '0 auto 1rem', opacity: 0.3, color: '#00ff88' }} />
                  <p style={{ fontSize: '1rem', color: '#bbb', margin: 0 }}>No active scout connections</p>
                  <p style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>Accepted connections unlock 1-on-1 direct messaging.</p>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.25rem' }}>
                  {acceptedConnections.map(conn => (
                    <motion.div
                      key={conn.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      style={{
                        background: '#0d1017',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: '16px',
                        padding: '1.5rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '1rem'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                        <div style={{
                          width: '46px',
                          height: '46px',
                          borderRadius: '12px',
                          background: 'rgba(0, 255, 136, 0.1)',
                          border: '1px solid rgba(0, 255, 136, 0.3)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#00ff88',
                          fontWeight: 700
                        }}>
                          {conn.scoutName?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h4 style={{ margin: 0, fontSize: '1.05rem', color: '#fff' }}>{conn.scoutName}</h4>
                          <span style={{ fontSize: '0.75rem', color: '#00ff88' }}>@{conn.scoutUsername || 'scout'}</span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#00ff88', fontSize: '0.8rem' }}>
                        <CheckCircle2 size={15} />
                        <span>Connected Scout</span>
                      </div>

                      <button
                        onClick={() => navigate(`/athlete/messages?conversationId=${conn.conversationId}`)}
                        style={{
                          width: '100%',
                          padding: '0.7rem',
                          borderRadius: '10px',
                          background: '#00ff88',
                          color: '#000',
                          border: 'none',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.5rem',
                          fontSize: '0.85rem',
                          marginTop: 'auto'
                        }}
                      >
                        <MessageSquare size={16} /> Open Direct Messages
                      </button>
                    </motion.div>
                  ))}
                </div>
              )
            )}

            {/* Tab 3: Watchlists */}
            {activeTab === 'watchlists' && (
              shortlists.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '4rem 1rem', color: '#666' }}>
                  <Sparkles size={42} style={{ margin: '0 auto 1rem', opacity: 0.3, color: '#00ff88' }} />
                  <p style={{ fontSize: '1rem', color: '#bbb', margin: 0 }}>No scouts have bookmarked you yet</p>
                  <p style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>Keep publishing performance videos and photos to get bookmarked by academy scouts.</p>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
                  {shortlists.map(s => (
                    <div
                      key={s.shortlistId || s.id}
                      style={{
                        background: '#0d1017',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: '16px',
                        padding: '1.5rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.75rem'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <Shield size={24} color="#00ff88" />
                        <div>
                          <h4 style={{ margin: 0, color: '#fff' }}>{s.scoutName}</h4>
                          <span style={{ fontSize: '0.75rem', color: '#aaa' }}>{s.organization || 'Academy Scout'}</span>
                        </div>
                      </div>
                      <p style={{ fontSize: '0.8rem', color: '#888', margin: 0 }}>
                        Bookmarked on {new Date(s.createdAt).toLocaleDateString()}
                      </p>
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
