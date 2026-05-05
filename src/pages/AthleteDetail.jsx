import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, MapPin, Activity, Trophy, 
  Video, Save, Info, Globe, Shield
} from 'lucide-react';
import ScoutLayout from '../components/ScoutLayout';
import VideoPlayer from '../components/VideoPlayer';
import api from '../api/axios';
import './ScoutDashboard.css';

export default function AthleteDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [athlete, setAthlete] = useState(null);
  const [loading, setLoading] = useState(true);
  const [shortlisting, setShortlisting] = useState(false);

  useEffect(() => {
    async function fetchAthlete() {
      try {
        setLoading(true);
        const { data } = await api.get(`/api/athletes/${id}`);
        setAthlete(data);
      } catch (err) {
        console.error('Failed to retrieve target dossier.');
      } finally {
        setLoading(false);
      }
    }
    fetchAthlete();
  }, [id]);

  const handleShortlist = async () => {
    setShortlisting(true);
    try {
      await api.post(`/api/scout/shortlist/${id}`);
    } catch (err) {
      console.error('Target acquisition failed.');
    } finally {
      setShortlisting(null);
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
                  <button className="sc-btn-primary" onClick={handleShortlist} disabled={shortlisting} style={{ width: '100%', justifyContent: 'center', marginBottom: '1rem' }}>
                    {shortlisting ? 'ACQUIRING...' : <><Save size={18} /> ADD TO SHORTLIST</>}
                  </button>
                  <button className="sc-btn-outline" style={{ width: '100%', justifyContent: 'center' }}>
                    <Globe size={18} /> REQUEST DIRECT INTEL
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
