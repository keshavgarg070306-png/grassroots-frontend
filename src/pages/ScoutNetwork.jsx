import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, Zap, Info, ChevronRight, User } from 'lucide-react';
import AthleteLayout from '../components/AthleteLayout';
import api from '../api/axios';
import './AthleteDashboard.css'; // Reusing OS grid styles

export default function ScoutNetwork() {
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchConnections() {
      try {
        setLoading(true);
        const { data } = await api.get('/api/scout/shortlist/athlete');
        setConnections(data);
      } catch (err) {
        console.error('Connection to scout grid failed.');
      } finally {
        setLoading(false);
      }
    }
    fetchConnections();
  }, []);

  return (
    <AthleteLayout>
      <div className="os-scout-network">
        <header className="os-view-header">
          <div className="header-status">
            <div className="status-dot pulsing" />
            <span>SCOUT GRID MONITOR ACTIVE</span>
          </div>
          <h2>SCOUT NETWORK</h2>
        </header>

        {loading ? (
          <div className="os-loader-wrap">
            <div className="os-loader" />
            <span>PINGING SCOUT TERMINALS...</span>
          </div>
        ) : (
          <div className="os-content">
            {connections.length > 0 ? (
              <div className="os-grid">
                <div className="connection-list">
                  {connections.map((conn) => (
                    <motion.div 
                      key={conn.shortlistId}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="os-card connection-card"
                    >
                      <div className="connection-main">
                        <div className="connection-avatar">
                          <User size={20} color="var(--gr-green)" />
                        </div>
                        <div className="connection-info">
                          <span className="scout-tag">VERIFIED SCOUT</span>
                          <h4>{conn.athleteName}</h4>
                          <p>Shortlisted you on {new Date(conn.shortlistedAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <ChevronRight size={20} color="var(--gr-text3)" />
                    </motion.div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="os-card empty-network-card">
                 <div className="empty-state">
                   <div className="empty-icon"><Shield size={64} /></div>
                   <h3>No Scout Connections Detected</h3>
                   <p>Your tactical dossier hasn't been shortlisted by any scouts yet. Improve your profile integrity to increase visibility.</p>
                   <div style={{ marginTop: '2rem' }}>
                      <div className="os-card preview-tip" style={{ display: 'inline-flex' }}>
                         <Zap size={16} color="var(--gr-green)" />
                         <span>PRO TIP: Athletes with bio and video are 12x more likely to be connected.</span>
                      </div>
                   </div>
                 </div>
              </div>
            )}
          </div>
        )}
      </div>

    </AthleteLayout>
  );
}
