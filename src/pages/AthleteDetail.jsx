import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, MapPin, Activity, Trophy, 
  Video, Save, Info, Globe, Shield, AlertCircle, RefreshCw, Star, Download
} from 'lucide-react';
import ScoutLayout from '../components/ScoutLayout';
import VideoPlayer from '../components/VideoPlayer';
import { athleteService, scoutService } from '../services/api';
import './ScoutDashboard.css';

export default function AthleteDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [athlete, setAthlete] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [shortlisting, setShortlisting] = useState(false);
  const [isShortlisted, setIsShortlisted] = useState(false);
  const [exporting, setExporting] = useState(false);

  const fetchAthleteAndShortlistStatus = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // 1. Fetch public profile
      const { data } = await athleteService.getPublicProfile(id);
      setAthlete(data);

      // 2. Fetch shortlist to see if already added
      const { data: shortlist } = await scoutService.getShortlist();
      setIsShortlisted(shortlist.some(item => item.athleteId === parseInt(id, 10)));
    } catch (err) {
      setError("Failed to retrieve public target dossier. Connection lost.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAthleteAndShortlistStatus();
  }, [id]);

  const handleToggleShortlist = async () => {
    setShortlisting(true);
    const originalState = isShortlisted;
    setIsShortlisted(!originalState); // Optimistic Update

    try {
      if (originalState) {
        await scoutService.removeShortlist(id);
      } else {
        await scoutService.shortlist(id);
      }
    } catch (err) {
      setIsShortlisted(originalState); // Rollback
      console.error("Shortlist toggle failed, rolling back:", err);
      alert("Shortlist synclink failed. Reverting watchlist status.");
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
      link.setAttribute('download', `${athlete.name.replace(/\s+/g, '_')}_profile.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error("PDF generation failed:", err);
      alert("Failed to compile tactical PDF dossier.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <ScoutLayout>
      <div className="sc-athlete-detail" style={{ padding: '3rem', maxWidth: '1200px', margin: '0 auto' }}>
        <button className="sc-btn-outline" onClick={() => navigate(-1)} style={{ marginBottom: '2.5rem', border: 'none', background: '#111', padding: '0.6rem 1rem' }}>
          <ArrowLeft size={16} /> BACK TO SEARCH
        </button>

        {loading ? (
          <div className="os-loader-wrap">
            <div className="os-loader" style={{ borderTopColor: 'var(--sc-blue)' }} />
            <span>DECRYPTING DOSSIER...</span>
          </div>
        ) : error ? (
          <div className="sc-panel" style={{ padding: '4rem', textAlign: 'center', borderColor: '#ff3e3e' }}>
            <AlertCircle size={48} color="#ff3e3e" style={{ margin: '0 auto 1rem auto' }} />
            <h3>TARGET RETRIEVAL EXCEPTION</h3>
            <p style={{ color: '#666', fontSize: '0.85rem', margin: '0.5rem 0 1.5rem 0' }}>{error}</p>
            <button className="sc-btn-primary" style={{ margin: '0 auto', background: '#ff3e3e' }} onClick={fetchAthleteAndShortlistStatus}>
              <RefreshCw size={16} /> RECONNECT DOSSIER
            </button>
          </div>
        ) : athlete ? (
          <div className="detail-layout" style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '3rem' }}>
            <div className="detail-main">
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="sc-card"
                style={{ padding: '3rem', marginBottom: '2rem' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2.5rem' }}>
                   <div>
                      <span className="sc-tag tag-blue" style={{ marginBottom: '1rem', display: 'inline-block' }}>{athlete.sport} Intel</span>
                      <h1 style={{ fontSize: '3rem', fontWeight: 800, color: '#fff' }}>{athlete.name}</h1>
                      <div style={{ display: 'flex', gap: '2rem', marginTop: '1rem', color: '#888' }}>
                         <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><MapPin size={16} /> {athlete.city}, {athlete.state}</span>
                         <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Activity size={16} /> {athlete.ageGroup?.replace('_', ' ')}</span>
                      </div>
                   </div>
                   <div className="athlete-avatar" style={{ width: '80px', height: '80px', fontSize: '2rem' }}>{athlete.name.charAt(0)}</div>
                </div>

                <div style={{ borderTop: '1px solid #1a1a2e', paddingTop: '2.5rem' }}>
                   <h3 className="card-title" style={{ fontSize: '0.75rem', color: 'var(--sc-blue)', marginBottom: '1rem' }}><Info size={14} /> TACTICAL NARRATIVE</h3>
                   <p style={{ fontSize: '1.1rem', lineHeight: '1.8', color: '#ccc', fontStyle: 'italic' }}>
                      {athlete.bio || 'No performance narrative provided for this target.'}
                   </p>
                </div>
              </motion.div>

              {athlete.videoUrl && (
                <div className="sc-card" style={{ padding: '1rem' }}>
                   <h3 className="card-title" style={{ fontSize: '0.75rem', color: 'var(--sc-blue)', marginBottom: '1.5rem', padding: '1rem 1rem 0' }}><Video size={16} /> PERFORMANCE REEL</h3>
                   <VideoPlayer url={athlete.videoUrl} athleteName={athlete.name} />
                </div>
              )}
            </div>

            <aside className="detail-sidebar">
               <div className="sc-card" style={{ background: 'var(--sc-blue-dim)', borderColor: 'var(--sc-blue)' }}>
                  <h3 style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>TARGET ACQUISITION</h3>
                  <p style={{ fontSize: '0.8rem', color: '#888', marginBottom: '2rem' }}>Add this athlete to your shortlist to track their performance progress.</p>
                  
                  <button 
                    className="sc-btn-primary" 
                    onClick={handleToggleShortlist} 
                    disabled={shortlisting} 
                    style={{ 
                      width: '100%', 
                      justifyContent: 'center', 
                      marginBottom: '1rem',
                      background: isShortlisted ? 'transparent' : 'var(--sc-blue)',
                      border: isShortlisted ? '1px solid var(--sc-blue)' : 'none',
                      color: isShortlisted ? 'var(--sc-blue)' : '#fff'
                    }}
                  >
                    {shortlisting ? 'ACQUIRING...' : isShortlisted ? <><Star size={18} fill="currentColor" /> SHORTLISTED</> : <><Save size={18} /> ADD TO SHORTLIST</>}
                  </button>

                  <button className="sc-btn-outline" onClick={handleExport} disabled={exporting} style={{ width: '100%', justifyContent: 'center' }}>
                    {exporting ? 'EXPORTING...' : <><Download size={18} /> EXPORT Dossier PDF</>}
                  </button>
               </div>

               <div className="sc-card" style={{ marginTop: '2rem' }}>
                  <h3 style={{ fontSize: '0.75rem', color: '#444', marginBottom: '1.5rem' }}>SYSTEM DATA</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                     <div className="meta-row" style={{ justifyContent: 'space-between' }}>
                        <span>Target ID</span>
                        <strong style={{ color: '#fff' }}>GR-{athlete.id}</strong>
                     </div>
                     <div className="meta-row" style={{ justifyContent: 'space-between' }}>
                        <span>Status</span>
                        <strong style={{ color: '#00ff41' }}>VERIFIED</strong>
                     </div>
                  </div>
               </div>
            </aside>
          </div>
        ) : (
          <div className="sc-panel" style={{ padding: '5rem', textAlign: 'center' }}>
             <Shield size={48} color="#ff3e3e" style={{ marginBottom: '1rem' }} />
             <h3>TARGET NOT FOUND</h3>
          </div>
        )}
      </div>
    </ScoutLayout>
  );
}
