import React, { useState, useEffect } from 'react';
import Chart from 'react-apexcharts';
import { BarChart3, PieChart, Activity, Globe, TrendingUp, Users, Radar } from 'lucide-react';
import ScoutLayout from '../components/ScoutLayout';
import TacticalMap from '../components/TacticalMap';
import api from '../api/axios';
import './ScoutDashboard.css';
import Skeleton from '../components/Skeleton';

export default function RadarStats() {
  const [stats, setStats] = useState({ total: 0, bySport: {}, byState: {} });
  const [athletes, setAthletes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);
        const { data } = await api.get('/api/search/athletes/map');
        setAthletes(data);
        
        const sportMap = {};
        const stateMap = {};
        data.forEach(athlete => {
          sportMap[athlete.sport] = (sportMap[athlete.sport] || 0) + 1;
          stateMap[athlete.state] = (stateMap[athlete.state] || 0) + 1;
        });

        setStats({
          total: data.length,
          bySport: sportMap,
          byState: stateMap
        });
      } catch (err) {
        console.error('Stats synchronization failed.');
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  const barOptions = {
    chart: { type: 'bar', toolbar: { show: false }, background: 'transparent' },
    plotOptions: { bar: { borderRadius: 4, horizontal: true } },
    dataLabels: { enabled: false },
    theme: { mode: 'dark' },
    colors: ['#00a8ff'],
    xaxis: { 
      categories: Object.keys(stats.bySport),
      labels: { style: { colors: '#666' } }
    },
    yaxis: { labels: { style: { colors: '#666' } } },
    grid: { borderColor: '#111' },
    tooltip: { theme: 'dark' }
  };

  const donutOptions = {
    chart: { type: 'donut', background: 'transparent' },
    labels: Object.keys(stats.byState),
    theme: { mode: 'dark' },
    colors: ['#00a8ff', '#00ff88', '#ff0055', '#ffaa00', '#9900ff'],
    legend: { position: 'bottom', labels: { colors: '#888' } },
    stroke: { show: false }
  };

  return (
    <ScoutLayout>
      <div className="sc-stats-view">
        <header className="os-view-header">
           <div className="header-status">
              <div className="status-dot live" />
              <span>GEOGRAPHIC TALENT REACH</span>
           </div>
           <h2>Scout Talent Analytics</h2>
        </header>

        {loading ? (
          <div className="stats-distributed-grid">
             <div className="side-intel-column">
                <Skeleton height={180} />
                <Skeleton height={180} />
             </div>
             <div className="main-radar-area">
                <Skeleton height={500} />
             </div>
             <div className="analytics-column">
                <Skeleton height={240} />
                <Skeleton height={240} />
             </div>
          </div>
        ) : (
          <div className="stats-distributed-grid">
            {/* Left Column: Macro Numbers */}
            <div className="side-intel-column">
               <div className="os-card hero-stat">
                  <div className="stat-meta"><Users size={16} /> ATHLETES LOCATED</div>
                  <div className="stat-value">{stats.total}</div>
                  <div className="stat-trend positive">LIVE PROFILES</div>
               </div>
               
               <div className="os-card hero-stat">
                  <div className="stat-meta"><Globe size={16} /> STATES & REGIONS</div>
                  <div className="stat-value">{Object.keys(stats.byState).length}</div>
                  <div className="stat-trend">ACTIVE COVERAGE</div>
               </div>
            </div>

            {/* Center Column: Tactical Map */}
            <div className="main-radar-area">
               <div className="os-card map-panel">
                  <div className="panel-header"><Radar size={14} /> TALENT GEOGRAPHIC MAP</div>
                  <TacticalMap athletes={athletes} />
               </div>
            </div>

            {/* Right Column: Analytics */}
            <div className="analytics-column">
               <div className="os-card chart-mini">
                  <div className="panel-header"><Activity size={14} /> ATHLETES BY SPORT</div>
                  <Chart options={barOptions} series={[{ data: Object.values(stats.bySport) }]} type="bar" height={200} />
               </div>

               <div className="os-card chart-mini">
                  <div className="panel-header"><PieChart size={14} /> REGIONAL DISTRIBUTION</div>
                  <Chart options={donutOptions} series={Object.values(stats.byState)} type="donut" height={200} />
               </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .sc-stats-view { padding: 2rem; max-width: 100%; margin: 0; }
        .stats-distributed-grid {
          display: grid;
          grid-template-columns: 320px 1fr 380px;
          gap: 2rem;
          margin-top: 2rem;
          height: calc(100vh - 200px);
        }

        .side-intel-column, .analytics-column {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .main-radar-area { height: 100%; }
        .map-panel { height: 100%; padding: 0.5rem !important; display: flex; flex-direction: column; }
        .panel-header { 
          font-size: 0.6rem; 
          font-weight: 800; 
          color: var(--sc-blue); 
          padding: 1rem; 
          letter-spacing: 2px;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          opacity: 0.6;
        }

        .hero-stat { flex: 1; padding: 2rem !important; }
        .chart-mini { flex: 1; padding: 1.5rem !important; }
        
        .stat-meta { display: flex; align-items: center; gap: 0.75rem; font-size: 0.65rem; color: #555; }
        .stat-value { font-size: 3.5rem; font-weight: 800; color: #fff; line-height: 1.2; margin: 0.5rem 0; }
        .stat-trend { font-size: 0.55rem; font-family: monospace; color: #333; }
        .stat-trend.positive { color: var(--sc-blue); }

        @media (max-width: 1600px) {
          .stats-distributed-grid { grid-template-columns: 280px 1fr 320px; }
        }

        @media (max-width: 1200px) {
          .stats-distributed-grid { grid-template-columns: 1fr 1fr; height: auto; }
          .main-radar-area { grid-column: span 2; order: -1; height: 500px; }
        }

        @media (max-width: 768px) {
          .stats-distributed-grid { display: flex; flex-direction: column; height: auto; }
          .main-radar-area { height: 350px; }
        }
      `}</style>
    </ScoutLayout>
  );
}
