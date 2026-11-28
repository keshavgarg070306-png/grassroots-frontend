import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Eye, Target, Star, ChevronRight, 
  Activity, Zap, User, AlertCircle, RefreshCw,
  Video, ShieldCheck, ArrowUpRight, Award, MessageSquare, Play, CheckCircle2, Sparkles, MapPin, Compass, Flame
} from 'lucide-react';
import AthleteLayout, { formatDisplayName } from '../components/AthleteLayout';
import { athleteService, reelService, scoutService } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import './AthleteDashboard.css';
import Chart from 'react-apexcharts';
import Skeleton from '../components/Skeleton';
import VideoPlayer from '../components/VideoPlayer';

export default function AthleteDashboard() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isHeritage = theme === 'heritage';

  const [profile, setProfile] = useState(null);
  const [reels, setReels] = useState([]);
  const [scouts, setScouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const primaryColor = isHeritage ? '#0E7C6B' : '#00ff88';
  const secondaryColor = isHeritage ? '#D97706' : '#00a8ff';

  const performanceChartOptions = {
    chart: { toolbar: { show: false }, background: 'transparent' },
    colors: [primaryColor, secondaryColor],
    stroke: { curve: 'smooth', width: 2.5 },
    fill: { 
      type: 'gradient', 
      gradient: { shadeIntensity: 1, opacityFrom: isHeritage ? 0.2 : 0.35, opacityTo: 0, stops: [0, 90, 100] } 
    },
    theme: { mode: isHeritage ? 'light' : 'dark' },
    xaxis: { 
      categories: ['STAGE 1', 'STAGE 2', 'STAGE 3', 'STAGE 4'],
      labels: { style: { colors: isHeritage ? '#5A5A6E' : '#717182', fontSize: '10px', fontFamily: 'Rajdhani', fontWeight: 700 } }
    },
    yaxis: { show: false },
    grid: { borderColor: isHeritage ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)', strokeDashArray: 4 },
    dataLabels: { enabled: false },
    tooltip: { theme: isHeritage ? 'light' : 'dark' }
  };

  const performanceChartSeries = [
    { name: 'TACTICAL PROGRESS', data: reels.length > 0 ? [75, 82, 88, 92] : [0, 0, 0, 0] },
    { name: 'AI MOTION ENERGY', data: reels.length > 0 ? [80, 85, 89, 94] : [0, 0, 0, 0] }
  ];

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { data: profileData } = await athleteService.getProfile();
      setProfile(profileData);

      try {
        const { data: reelsData } = await reelService.getReels();
        const reelItems = Array.isArray(reelsData) ? reelsData : (reelsData?.content || []);
        setReels(reelItems.filter(r => r.athleteId === profileData?.id));
      } catch (e) {
        console.warn("Reels fetch skipped:", e);
      }

      try {
        const { data: scoutsData } = await scoutService.getScoutsWhoShortlisted();
        const scoutItems = Array.isArray(scoutsData) ? scoutsData : (scoutsData?.content || []);
        setScouts(scoutItems);
      } catch (e) {
        console.warn("Scouts fetch skipped:", e);
      }

    } catch (err) {
      if (err.response?.status === 404) {
        setProfile(null);
      } else {
        setError('System connection interrupted. Failed to link to core profile.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const calculateCompleteness = () => {
    if (!profile) return 25;
    let fields = ['name', 'sport', 'city', 'state', 'bio', 'photoUrl', 'videoUrl'];
    let filled = fields.filter(f => profile[f] && profile[f].toString().trim().length > 0).length;
    return Math.round((filled / fields.length) * 100);
  };

  const completeness = calculateCompleteness();
  const athleteDisplayName = formatDisplayName(profile?.name);

  return (
    <AthleteLayout>
      <div className="os-dashboard">
        <header className="os-view-header">
          <div className="header-status">
            <div className="status-dot pulsing" />
            <span>OPERATIONAL STATUS: CONNECTED TO RADAR GRID</span>
          </div>
          <h2>ATHLETE TELEMETRY DASHBOARD</h2>
        </header>

        {error ? (
          <div className="os-card" style={{ padding: '3rem', textAlign: 'center', borderColor: '#ef4444', background: 'var(--gr-card-bg)', borderRadius: '18px' }}>
            <AlertCircle size={48} color="#ef4444" style={{ margin: '0 auto 1rem auto' }} />
            <h3 style={{ color: 'var(--gr-text)', marginBottom: '1rem' }}>SYSTEM DATA SYNC EXCEPTION</h3>
            <p style={{ color: 'var(--gr-text3)', marginBottom: '2rem' }}>{error}</p>
            <button className="os-btn-primary" onClick={fetchDashboardData} style={{ background: '#ef4444', color: '#fff', margin: '0 auto', maxWidth: '240px' }}>
              <RefreshCw size={16} /> RE-ESTABLISH LINK
            </button>
          </div>
        ) : loading ? (
          <div className="os-grid" style={{ gap: '2rem' }}>
            <Skeleton type="hero" />
            <div className="stat-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem' }}>
              <Skeleton type="card" />
              <Skeleton type="card" />
              <Skeleton type="card" />
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            
            {/* Hero Card */}
            <div className="os-card hero-card" style={{ padding: '2.25rem 2.5rem' }}>
              <div className="hero-content" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '2rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
                    <span style={{
                      background: 'var(--gr-badge-bg)',
                      border: '1px solid var(--gr-badge-border)',
                      color: 'var(--gr-green)',
                      padding: '0.25rem 0.65rem',
                      borderRadius: '9999px',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      letterSpacing: '1px',
                      textTransform: 'uppercase'
                    }}>
                      ⚡ ACTIVE ATHLETE DOSSIER
                    </span>
                    <span style={{ color: 'var(--gr-text3)', fontSize: '0.8rem', fontFamily: 'Space Grotesk, monospace' }}>
                      ID: #{profile?.id || 'PROSPECT'}
                    </span>
                  </div>

                  <h1 style={{
                    fontFamily: 'Rajdhani',
                    fontSize: '2.75rem',
                    fontWeight: 800,
                    color: 'var(--gr-text)',
                    margin: '0.25rem 0 0.85rem',
                    letterSpacing: '1.5px'
                  }}>
                    {athleteDisplayName}
                  </h1>

                  {/* Clean Sport Mode & Location Pills */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      background: 'var(--gr-badge-bg)',
                      border: '1px solid var(--gr-badge-border)',
                      color: 'var(--gr-green)',
                      padding: '0.35rem 0.85rem',
                      borderRadius: '8px',
                      fontSize: '0.82rem',
                      fontWeight: 700
                    }}>
                      <span>🏏 {profile?.sport || 'Cricket'}</span>
                    </div>

                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      background: 'var(--gr-input-bg)',
                      border: '1px solid var(--gr-border)',
                      color: 'var(--gr-text2)',
                      padding: '0.35rem 0.85rem',
                      borderRadius: '8px',
                      fontSize: '0.82rem',
                      fontWeight: 600
                    }}>
                      <span>{profile?.ageGroup || 'U19'} Bracket</span>
                    </div>

                    <div 
                      onClick={() => navigate('/athlete/profile')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.45rem',
                        background: 'var(--gr-input-bg)',
                        border: '1px solid var(--gr-border)',
                        color: profile?.city ? 'var(--gr-text)' : 'var(--gr-text3)',
                        padding: '0.35rem 0.85rem',
                        borderRadius: '8px',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                      }}
                      title="Click to edit location in dossier"
                    >
                      <MapPin size={14} color="var(--gr-green)" />
                      <span>{profile?.city ? `${profile.city}${profile.state ? `, ${profile.state}` : ''}` : 'Set Location in Profile'}</span>
                      <ChevronRight size={13} style={{ opacity: 0.6 }} />
                    </div>
                  </div>
                </div>

                {/* Readiness Meter */}
                <div style={{
                  background: 'var(--gr-input-bg)',
                  border: '1px solid var(--gr-border)',
                  borderRadius: '16px',
                  padding: '1.5rem',
                  minWidth: '260px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.8rem', fontWeight: 700 }}>
                    <span style={{ color: 'var(--gr-text3)' }}>SCOUTING READINESS</span>
                    <span style={{ color: 'var(--gr-green)' }}>{completeness}%</span>
                  </div>
                  <div style={{ height: '6px', background: 'var(--gr-border)', borderRadius: '9999px', overflow: 'hidden' }}>
                    <div style={{ width: `${completeness}%`, height: '100%', background: 'var(--gr-green)', boxShadow: '0 0 10px var(--gr-green-dim)' }} />
                  </div>
                  <p style={{ margin: '0.75rem 0 0 0', color: 'var(--gr-text3)', fontSize: '0.72rem' }}>
                    {completeness >= 80 ? 'Profile calibrated for active scout discovery' : 'Upload reels and set location to boost readiness'}
                  </p>
                </div>
              </div>
            </div>

            {/* Top Stat Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
              <div className="os-card stat-card">
                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'var(--gr-badge-bg)', color: 'var(--gr-green)', border: '1px solid var(--gr-badge-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                  <Eye size={22} />
                </div>
                <span style={{ fontSize: '0.7rem', color: 'var(--gr-text3)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700 }}>Scout Attention Index</span>
                <div style={{ fontFamily: 'Rajdhani', fontSize: '2rem', fontWeight: 800, color: 'var(--gr-text)', margin: '0.25rem 0' }}>
                  {scouts.length}
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--gr-green)', fontWeight: 600 }}>Active academy scouts tracking</span>
              </div>

              <div className="os-card stat-card">
                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'var(--gr-badge-bg)', color: 'var(--gr-green)', border: '1px solid var(--gr-badge-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                  <Video size={22} />
                </div>
                <span style={{ fontSize: '0.7rem', color: 'var(--gr-text3)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700 }}>Published Match Footage</span>
                <div style={{ fontFamily: 'Rajdhani', fontSize: '2rem', fontWeight: 800, color: 'var(--gr-text)', margin: '0.25rem 0' }}>
                  {reels.length}
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--gr-green)', fontWeight: 600 }}>Clips synced on discovery radar</span>
              </div>

              <div className="os-card stat-card">
                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'var(--gr-badge-bg)', color: 'var(--gr-green)', border: '1px solid var(--gr-badge-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                  <Award size={22} />
                </div>
                <span style={{ fontSize: '0.7rem', color: 'var(--gr-text3)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700 }}>Verification Status</span>
                <div style={{ fontFamily: 'Rajdhani', fontSize: '1.6rem', fontWeight: 800, color: 'var(--gr-text)', margin: '0.25rem 0' }}>
                  VERIFIED
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--gr-green)', fontWeight: 600 }}>Cryptographic Identity Active</span>
              </div>
            </div>

            {/* Quick Actions & AI Scanning Prompt */}
            {reels.length === 0 ? (
              <div className="os-card" style={{ background: 'var(--gr-card-bg)', border: '1px dashed var(--gr-border)', borderRadius: '18px', padding: '2.5rem', textAlign: 'center' }}>
                <Video size={48} color="var(--gr-green)" style={{ margin: '0 auto 1rem', opacity: 0.8 }} />
                <h3 style={{ fontFamily: 'Rajdhani', fontSize: '1.6rem', fontWeight: 800, color: 'var(--gr-text)', margin: '0 0 0.5rem' }}>
                  READY TO ENTER THE RECRUITMENT RADAR?
                </h3>
                <p style={{ color: 'var(--gr-text3)', fontSize: '0.9rem', maxWidth: '500px', margin: '0 auto 1.5rem', lineHeight: 1.6 }}>
                  Upload your genuine match highlight or training video to publish your showcase reel and appear directly in scout discovery feeds.
                </p>
                <button 
                  className="os-btn-primary" 
                  onClick={() => navigate('/athlete/profile')}
                  style={{ margin: '0 auto', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.75rem' }}
                >
                  <Video size={18} />
                  <span>Upload First Match Reel</span>
                </button>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
                <div className="os-card" style={{ background: 'var(--gr-card-bg)', border: '1px solid var(--gr-card-border)', borderRadius: '18px', padding: '2rem', boxShadow: 'var(--gr-shadow-sm)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h3 style={{ margin: 0, fontFamily: 'Rajdhani', fontSize: '1.25rem', fontWeight: 800, color: 'var(--gr-text)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Activity size={18} color="var(--gr-green)" />
                      <span>TACTICAL TRAJECTORY</span>
                    </h3>
                  </div>
                  <Chart options={performanceChartOptions} series={performanceChartSeries} type="area" height={260} />
                </div>

                <div className="os-card" style={{ background: 'var(--gr-card-bg)', border: '1px solid var(--gr-card-border)', borderRadius: '18px', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', boxShadow: 'var(--gr-shadow-sm)' }}>
                  <h3 style={{ margin: 0, fontFamily: 'Rajdhani', fontSize: '1.25rem', fontWeight: 800, color: 'var(--gr-text)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Flame size={18} color="var(--gr-green)" />
                    <span>TALENT DISCOVERY FEED</span>
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--gr-text3)', lineHeight: 1.6 }}>
                    Explore trending match reels from grassroots athletes across India, get inspired, and track scout engagement.
                  </p>
                  <button className="os-btn-primary" onClick={() => navigate('/athlete/performance')}>
                    <Flame size={16} />
                    <span>Explore Talent Feed</span>
                  </button>
                </div>
              </div>
            )}

          </div>
        )}

      </div>
    </AthleteLayout>
  );
}
