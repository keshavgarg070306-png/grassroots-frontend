import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, Zap, Info, ChevronRight, User, Eye, Sparkles, CheckCircle2, MessageSquare, ArrowUpRight } from 'lucide-react';
import AthleteLayout from '../components/AthleteLayout';
import api from '../api/axios';
import './AthleteDashboard.css';

export default function ScoutNetwork() {
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchConnections() {
      try {
        setLoading(true);
        const { data } = await api.get('/api/scout/shortlist/athlete');
        setConnections(data || []);
      } catch (err) {
        console.error('Connection to scout grid failed:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchConnections();
  }, []);

  return (
    <AthleteLayout>
      <div className="os-scout-network" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', paddingBottom: '3rem' }}>
        <header className="os-view-header">
          <div className="header-status">
            <div className="status-dot pulsing" />
            <span>SCOUT RADAR GRID // LIVE INCOMING TELEMETRY</span>
          </div>
          <h2>ACADEMY SCOUT NETWORK</h2>
        </header>

        {loading ? (
          <div className="os-loader-wrap" style={{ minHeight: '300px' }}>
            <div className="os-loader" />
            <span>PINGING SCOUT TERMINALS...</span>
          </div>
        ) : (
          <div className="os-content">
            {connections.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{
                  background: 'rgba(0, 255, 136, 0.08)',
                  border: '1px solid rgba(0, 255, 136, 0.25)',
                  padding: '1rem 1.5rem',
                  borderRadius: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  color: '#00ff88',
                  fontSize: '0.9rem'
                }}>
                  <Sparkles size={18} />
                  <span><strong>{connections.length} Academy Scouts</strong> have bookmarked your tactical dossier for priority recruitment evaluation.</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                  {connections.map((conn) => (
                    <motion.div 
                      key={conn.shortlistId}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      style={{
                        background: '#0f0f15',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: '18px',
                        padding: '1.75rem',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '1.25rem',
                        position: 'relative',
                        overflow: 'hidden'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                        <div style={{
                          width: '50px',
                          height: '50px',
                          borderRadius: '14px',
                          background: 'rgba(0, 255, 136, 0.1)',
                          border: '1px solid rgba(0, 255, 136, 0.3)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#00ff88',
                          flexShrink: 0
                        }}>
                          <Shield size={24} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <span style={{
                            display: 'inline-block',
                            background: 'rgba(0, 255, 136, 0.12)',
                            color: '#00ff88',
                            fontSize: '0.65rem',
                            fontWeight: 800,
                            padding: '0.15rem 0.5rem',
                            borderRadius: '4px',
                            letterSpacing: '1px',
                            textTransform: 'uppercase',
                            marginBottom: '0.35rem'
                          }}>
                            VERIFIED TALENT SCOUT
                          </span>
                          <h4 style={{ margin: '0 0 0.25rem', color: '#fff', fontSize: '1.1rem', fontFamily: 'Rajdhani', fontWeight: 800 }}>
                            {conn.scoutName || conn.athleteName || 'Senior Academy Scout'}
                          </h4>
                          <p style={{ margin: 0, color: '#888', fontSize: '0.8rem' }}>
                            {conn.scoutEmail || 'Verified Talent Evaluator'}
                          </p>
                        </div>
                      </div>

                      <div style={{
                        borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                        paddingTop: '1rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '0.78rem',
                        color: '#777'
                      }}>
                        <span>Added: {conn.shortlistedAt ? new Date(conn.shortlistedAt).toLocaleDateString() : 'Active'}</span>
                        <span style={{ color: '#00ff88', fontWeight: 700 }}>PRIORITY WATCHLIST</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="os-card" style={{ padding: '4rem 2rem', textAlign: 'center', background: '#0f0f15', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '20px' }}>
                <div style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '16px',
                  background: 'rgba(0, 255, 136, 0.1)',
                  border: '1px solid rgba(0, 255, 136, 0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1.5rem',
                  color: '#00ff88'
                }}>
                  <Eye size={32} />
                </div>
                <h3 style={{ color: '#fff', fontSize: '1.5rem', fontFamily: 'Rajdhani', fontWeight: 800, margin: '0 0 0.5rem' }}>
                  AWAITING SCOUT CONNECTIONS
                </h3>
                <p style={{ color: '#888', maxWidth: '460px', margin: '0 auto 2rem', fontSize: '0.9rem', lineHeight: 1.6 }}>
                  Your profile is actively published on the scout discovery feed. Upload high-quality match clips and fill out your bio metrics to trigger instant scout shortlists.
                </p>
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  padding: '0.75rem 1.25rem',
                  borderRadius: '12px',
                  color: '#ccc',
                  fontSize: '0.82rem'
                }}>
                  <Zap size={16} color="#00ff88" />
                  <span>PRO TIP: Athletes with 2+ match reels are 8x more likely to be added to priority shortlists.</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </AthleteLayout>
  );
}
