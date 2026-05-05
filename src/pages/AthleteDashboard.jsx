import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Eye, Target, Star, ChevronRight, 
  Activity, Zap, User, AlertCircle
} from 'lucide-react';
import AthleteLayout from '../components/AthleteLayout';
import api from '../api/axios';
import './AthleteDashboard.css';
import Chart from 'react-apexcharts';
import Skeleton from '../components/Skeleton';

export default function AthleteDashboard() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const performanceChartOptions = {
    chart: { toolbar: { show: false }, background: 'transparent' },
    colors: ['#00ff41', '#00a8ff'],
    stroke: { curve: 'smooth', width: 2 },
    fill: { 
      type: 'gradient', 
      gradient: { shadeIntensity: 1, opacityFrom: 0.3, opacityTo: 0, stops: [0, 90, 100] } 
    },
    theme: { mode: 'dark' },
    xaxis: { 
      categories: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN'],
      labels: { style: { colors: '#333', fontSize: '10px' } }
    },
    yaxis: { show: false },
    grid: { borderColor: '#111', strokeDashArray: 4 },
    dataLabels: { enabled: false },
    tooltip: { theme: 'dark' }
  };

  const performanceChartSeries = [
    { name: 'AGILITY', data: [65, 68, 75, 82, 85, 88] },
    { name: 'SPEED', data: [22, 24, 23, 26, 28, 30] }
  ];

  useEffect(() => {
    async function fetchDashboard() {
      try {
        setLoading(true);
        const { data } = await api.get('/api/athletes/me');
        setProfile(data);
      } catch (err) {
        if (err.response?.status === 404) {
          setProfile(null);
        } else {
          setError('System connection interrupted.');
        }
      } finally {
        setLoading(false);
      }
    }
    fetchDashboard();
  }, []);

  const calculateCompleteness = () => {
    if (!profile) return 0;
    let fields = ['name', 'sport', 'city', 'state', 'bio', 'videoUrl'];
    let filled = fields.filter(f => profile[f]).length;
    return Math.round((filled / fields.length) * 100);
  };

  const completeness = calculateCompleteness();

  return (
    <AthleteLayout>
      <div className="os-dashboard">
        <header className="os-view-header">
          <div className="header-status">
            <div className="status-dot pulsing" />
            <span>OPERATIONAL STATUS: READY</span>
          </div>
          <h2>DASHBOARD OVERVIEW</h2>
        </header>

        {loading ? (
          <div className="os-grid" style={{ gap: '2rem' }}>
            <Skeleton type="hero" />
            <div className="stat-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem' }}>
              <Skeleton type="card" />
              <Skeleton type="card" />
              <Skeleton type="card" />
            </div>
          </div>
        ) : (
          <div className="os-grid">
            {/* --- Hero Card --- */}
            <motion.section 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="os-card hero-card"
            >
              <div className="hero-content">
                <div className="hero-identity">
                  <span className="os-tag tag-premium">Verified Prospect</span>
                  <h1 className="hero-name">{profile?.name || 'INITIALIZING...'}</h1>
                  <p className="hero-meta">
                    {profile ? `${profile.sport} • ${profile.city}, ${profile.state} • ${profile.ageGroup}` : 'Deploy profile to start tracking'}
                  </p>
                </div>
                
                <div className="hero-completeness">
                   <div className="completeness-info">
                     <span>Profile Integrity</span>
                     <strong>{completeness}%</strong>
                   </div>
                   <div className="completeness-track">
                     <motion.div 
                        className="completeness-bar" 
                        initial={{ width: 0 }}
                        animate={{ width: `${completeness}%` }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                     />
                   </div>
                </div>
              </div>
            </motion.section>

            {/* --- Stat Grid --- */}
            <div className="stat-grid">
              <div className="os-card stat-card">
                <div className="stat-icon"><Eye size={20} /></div>
                <div className="stat-data">
                  <span className="stat-label">Profile Views</span>
                  <strong className="stat-value">0</strong>
                </div>
                <div className="stat-chart-mini v1" />
              </div>
              <div className="os-card stat-card">
                <div className="stat-icon"><Target size={20} /></div>
                <div className="stat-data">
                  <span className="stat-label">Scout Connections</span>
                  <strong className="stat-value">0</strong>
                </div>
                <div className="stat-chart-mini v2" />
              </div>
              <div className="os-card stat-card">
                <div className="stat-icon"><Star size={20} /></div>
                <div className="stat-data">
                  <span className="stat-label">Shortlist Count</span>
                  <strong className="stat-value">0</strong>
                </div>
                <div className="stat-chart-mini v3" />
              </div>
            </div>

            <div className="dashboard-columns">
              <div style={{ flex: 2, display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                {/* --- Activity Feed --- */}
                <div className="os-card activity-card">
                  <h3 className="card-title"><Activity size={16} /> Recent Activity</h3>
                  <div className="empty-state">
                    <div className="empty-icon"><Zap size={32} /></div>
                    <p>No tactical activity detected in this sector.</p>
                  </div>
                </div>

                {/* --- Performance Evolution --- */}
                <div className="os-card">
                   <h3 className="card-title"><Activity size={18} /> Performance Evolution</h3>
                   <div className="chart-wrap" style={{ marginTop: '2rem' }}>
                      <Chart 
                        options={performanceChartOptions}
                        series={performanceChartSeries}
                        type="area"
                        height={300}
                      />
                   </div>
                </div>
              </div>

              {/* --- CTA / Quick Actions --- */}
              <div className="os-side-stack">
                {completeness < 100 && (
                  <div className="os-card alert-card">
                    <div className="alert-header">
                      <AlertCircle size={20} color="#fcd34d" />
                      <span>INTEGRITY ALERT</span>
                    </div>
                    <h3>Profile Incomplete</h3>
                    <p>Your dossier is missing critical performance data. Scouts may ignore incomplete profiles.</p>
                    <button className="os-btn-primary" onClick={() => navigate('/athlete/profile')}>
                      Resolve Now <ChevronRight size={16} />
                    </button>
                  </div>
                )}
                
                <div className="os-card quick-action-card">
                   <h3 className="card-title">Quick Operations</h3>
                   <div className="action-btns">
                      <button className="action-btn" onClick={() => navigate('/athlete/profile')}>
                        <User size={16} /> Edit Dossier
                      </button>
                   </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AthleteLayout>
  );
}
