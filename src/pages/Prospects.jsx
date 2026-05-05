import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, Trash2, ChevronRight, Eye, Shield } from 'lucide-react';
import ScoutLayout from '../components/ScoutLayout';
import api from '../api/axios';
import './ScoutDashboard.css';

export default function Prospects() {
  const navigate = useNavigate();
  const [shortlist, setShortlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchShortlist();
  }, []);

  const fetchShortlist = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/api/scout/shortlist');
      setShortlist(data || []);
    } catch (err) {
      console.error('Failed to retrieve intelligence shortlist.');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (athleteId) => {
    try {
      await api.delete(`/api/scout/shortlist/${athleteId}`);
      setShortlist(shortlist.filter(item => item.athleteId !== athleteId));
    } catch (err) {
      console.error('Target release failed.');
    }
  };

  return (
    <ScoutLayout>
      <div className="sc-prospects-view" style={{ padding: '3rem' }}>
        <header className="os-view-header" style={{ marginBottom: '3rem' }}>
          <div className="header-status" style={{ color: 'var(--sc-blue)' }}>
            <div className="status-dot pulsing" style={{ background: 'var(--sc-blue)' }} />
            <span>ACTIVE WATCHLIST: {shortlist.length} NODES</span>
          </div>
          <h2 style={{ fontSize: '2rem' }}>PROSPECTS Intel</h2>
        </header>

        {loading ? (
          <div className="os-loader-wrap">
            <div className="os-loader" style={{ borderTopColor: 'var(--sc-blue)' }} />
            <span>DECRYPTING SHORTLIST...</span>
          </div>
        ) : shortlist.length > 0 ? (
          <div className="sc-grid-large" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
            {shortlist.map((item) => (
              <motion.div 
                key={item.shortlistId}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="sc-card"
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                   <div className="sc-tag tag-blue">{item.sport}</div>
                   <div style={{ color: '#444', fontSize: '0.65rem', fontWeight: 800 }}>ID: GR-{item.athleteId}</div>
                </div>
                
                <h4 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{item.athleteName}</h4>
                <p style={{ color: '#888', fontSize: '0.85rem', marginBottom: '1.5rem' }}>{item.city}, {item.state}</p>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                   <button className="sc-btn-outline mini" onClick={() => handleRemove(item.athleteId)} style={{ color: '#ff3e3e' }}>
                      <Trash2 size={14} /> RELEASE
                   </button>
                   <button className="sc-btn-primary mini" onClick={() => navigate(`/scout/athlete/${item.athleteId}`)}>
                      <Eye size={14} /> VIEW INTEL
                   </button>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="sc-panel" style={{ padding: '8rem 0', textAlign: 'center' }}>
            <Shield size={64} color="#1a1a2e" style={{ marginBottom: '2rem' }} />
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Your shortlist is empty</h3>
            <p style={{ color: '#888', marginBottom: '2.5rem' }}>Discover talent on the Talent Feed and acquire new targets.</p>
            <button className="sc-btn-primary" onClick={() => navigate('/scout/dashboard')} style={{ margin: '0 auto' }}>
              GO TO RADAR
            </button>
          </div>
        )}
      </div>
    </ScoutLayout>
  );
}
