import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter, Download, User, MapPin, Trophy, ChevronRight, AlertCircle } from 'lucide-react';
import Layout from '../components/Layout';
import api from '../api/axios';
import '../components/Dashboard.css';

export default function Athletes() {
  const navigate = useNavigate();
  const [athletes, setAthletes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchAthletes() {
      try {
        setLoading(true);
        const { data } = await api.get('/api/search/athletes');
        setAthletes(data.content || []);
      } catch (err) {
        setError('Network grid failure. Discovery offline.');
      } finally {
        setLoading(false);
      }
    }
    fetchAthletes();
  }, []);

  return (
    <Layout>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}
      >
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Athlete Discovery</h1>
          <p style={{ color: 'var(--gr-text2)', fontSize: '1rem', marginTop: '0.4rem' }}>
            Browse through <span style={{ color: 'var(--gr-green)' }}>high-potential talent</span> across the globe.
          </p>
        </div>
      </motion.div>

      {error ? (
        <div className="panel" style={{ textAlign: 'center', padding: '4rem', color: '#ef4444' }}>
          <AlertCircle size={48} style={{ marginBottom: '1rem' }} />
          <p>{error}</p>
        </div>
      ) : loading ? (
        <div style={{ textAlign: 'center', padding: '4rem' }}>
          <div className="auth-spinner" style={{ margin: '0 auto' }}></div>
          <p style={{ marginTop: '1rem', color: '#888' }}>Decoding talent signal...</p>
        </div>
      ) : (
        <motion.div 
          className="panel glass"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          {athletes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem', color: '#555' }}>No intelligence found in this sector.</div>
          ) : (
            <table className="gr-table">
              <thead>
                <tr>
                  <th>Athlete</th>
                  <th>Sport</th>
                  <th>Location</th>
                  <th>ID</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {athletes.map((a, i) => (
                  <motion.tr 
                    key={a.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="interactive-row"
                  >
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div className="topbar-avatar" style={{ width: 40, height: 40, borderRadius: 8, background: 'var(--gr-bg3)', color: 'var(--gr-green)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {a.name.charAt(0)}
                        </div>
                        <div>
                          <div className="cell-bold" style={{ fontSize: '0.95rem' }}>{a.name}</div>
                        </div>
                      </div>
                    </td>
                    <td>{a.sport}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem' }}>
                        <MapPin size={12} color="var(--gr-text3)" /> {a.city}, {a.state}
                      </div>
                    </td>
                    <td>
                      <span className="gr-tag tag-green">
                        GR-{a.id}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button 
                        className="btn-outline" 
                        style={{ padding: '0.5rem 1rem', fontSize: '0.75rem', borderRadius: 4 }}
                        onClick={() => navigate(`/athlete/profile/${a.id}`)}
                      >
                        View Profile
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          )}
        </motion.div>
      )}
    </Layout>
  );
}

