import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { motion, AnimatePresence } from 'framer-motion';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
  Search, Filter, Map as MapIcon, Users, Star, 
  ChevronRight, Activity, Radar, Shield, Zap, 
  Plus, Eye, MapPin
} from 'lucide-react';
import ScoutLayout from '../components/ScoutLayout';
import api from '../api/axios';
import './ScoutDashboard.css';

// Leaflet marker fix
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

export default function ScoutDashboard() {
  const navigate = useNavigate();
  const [mapPins, setMapPins] = useState([]);
  const [athletes, setAthletes] = useState([]);
  const [filters, setFilters] = useState({ sport: '', state: '', ageGroup: '' });
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [shortlisting, setShortlisting] = useState(null);

  const sports = ["Athletics", "Football", "Cricket", "Kabaddi", "Wrestling", "Boxing", "Badminton", "Hockey", "Basketball", "Other"];
  const states = ["Maharashtra", "Punjab", "Kerala", "Haryana", "Delhi", "Tamil Nadu", "Karnataka", "Uttar Pradesh", "West Bengal", "Gujarat"];

  useEffect(() => {
    fetchMapData();
    handleSearch(); // Initial search
  }, []);

  const fetchMapData = async () => {
    try {
      const { data } = await api.get('/api/search/athletes/map');
      setMapPins(data);
    } catch (err) {
      console.error('Satellite link offline.');
    }
  };

  const handleSearch = async () => {
    setSearching(true);
    try {
      const params = new URLSearchParams();
      if (filters.sport) params.append('sport', filters.sport);
      if (filters.state) params.append('state', filters.state);
      if (filters.ageGroup) params.append('ageGroup', filters.ageGroup);
      
      const { data } = await api.get(`/api/search/athletes?${params.toString()}`);
      setAthletes(data.content || []);
    } catch (err) {
      console.error('Intelligence query failed.');
    } finally {
      setSearching(false);
      setLoading(false);
    }
  };

  const handleShortlist = async (athleteId) => {
    setShortlisting(athleteId);
    try {
      await api.post(`/api/scout/shortlist/${athleteId}`);
      // Visual feedback or toast could go here
    } catch (err) {
      console.error('Target acquisition failed.');
    } finally {
      setShortlisting(null);
    }
  };

  return (
    <ScoutLayout>
      <div className="scout-dashboard-split">
        {/* --- Left Panel: Map View --- */}
        <section className="dashboard-map-panel">
          <div className="panel-overlay-header">
            <div className="header-status">
              <div className="status-dot pulsing" />
              <span>LIVE SATELLITE FEED: ACTIVE</span>
            </div>
          </div>
          
          <MapContainer center={[20.5937, 78.9629]} zoom={5} zoomControl={false} className="leaflet-full-height">
            <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
            {mapPins.map((pin) => (
              <Marker 
                key={pin.id} 
                position={[pin.latitude || 20, pin.longitude || 78]}
                icon={new L.DivIcon({
                  className: 'custom-marker',
                  html: `<div class="glow-pin"></div>`
                })}
              >
                <Popup className="tactical-popup">
                  <div className="popup-content">
                    <span className="os-tag tag-premium">{pin.sport}</span>
                    <h4>{pin.name}</h4>
                    <p>{pin.city}, {pin.ageGroup}</p>
                    <button className="sc-btn-primary mini" onClick={() => navigate(`/scout/athlete/${pin.id}`)}>
                      VIEW DOSSIER
                    </button>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </section>

        {/* --- Right Panel: Filters & Grid --- */}
        <aside className="dashboard-data-panel">
          <div className="data-panel-inner">
            <div className="filter-block sc-panel">
              <div className="filter-header">
                <h3><Filter size={16} /> TARGET PARAMETERS</h3>
                <span className="result-count">{athletes.length} NODES</span>
              </div>
              
              <div className="filter-grid">
                <div className="sc-input-group">
                  <label>Discipline</label>
                  <select value={filters.sport} onChange={e => setFilters({...filters, sport: e.target.value})}>
                    <option value="">ALL SPORTS</option>
                    {sports.map(s => <option key={s} value={s}>{s.toUpperCase()}</option>)}
                  </select>
                </div>
                <div className="sc-input-group">
                  <label>Sector (State)</label>
                  <select value={filters.state} onChange={e => setFilters({...filters, state: e.target.value})}>
                    <option value="">NATIONAL</option>
                    {states.map(s => <option key={s} value={s}>{s.toUpperCase()}</option>)}
                  </select>
                </div>
                <div className="sc-input-group">
                  <label>Bracket</label>
                  <select value={filters.ageGroup} onChange={e => setFilters({...filters, ageGroup: e.target.value})}>
                    <option value="">ALL AGES</option>
                    <option value="UNDER_16">U16</option>
                    <option value="UNDER_19">U19</option>
                    <option value="UNDER_23">U23</option>
                    <option value="SENIOR">SENIOR</option>
                  </select>
                </div>
              </div>

              <button className="sc-btn-primary full-width" onClick={handleSearch} disabled={searching}>
                {searching ? 'ANALYZING...' : <><Search size={18} /> EXECUTE SEARCH</>}
              </button>
            </div>

            <div className="athlete-grid-results">
              {loading ? (
                <div className="os-loader-wrap">
                  <div className="os-loader" />
                  <span>SYNCING TARGETS...</span>
                </div>
              ) : athletes.length > 0 ? (
                <div className="scout-grid">
                  {athletes.map((athlete) => (
                    <motion.div 
                      key={athlete.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="sc-card athlete-card-intel"
                    >
                      <div className="card-top">
                        <div className="athlete-brief">
                          <h4>{athlete.name}</h4>
                          <span className="sc-tag tag-blue">{athlete.sport}</span>
                        </div>
                        <div className="athlete-avatar">{athlete.name.charAt(0)}</div>
                      </div>
                      <div className="card-mid">
                        <div className="meta-row"><MapPin size={12} /> {athlete.city}, {athlete.state}</div>
                        <div className="meta-row"><Activity size={12} /> {athlete.ageGroup?.replace('_', ' ')}</div>
                      </div>
                      <div className="card-actions">
                        <button 
                          className="sc-btn-outline mini" 
                          onClick={() => handleShortlist(athlete.id)}
                          disabled={shortlisting === athlete.id}
                        >
                          {shortlisting === athlete.id ? '...' : <Plus size={14} />}
                        </button>
                        <button className="sc-btn-primary mini" onClick={() => navigate(`/scout/athlete/${athlete.id}`)}>
                          <Eye size={14} /> INTEL
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="empty-state-card sc-panel">
                  <Radar size={48} color="var(--sc-border)" />
                  <p>NO TARGETS DETECTED IN CURRENT SECTOR</p>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </ScoutLayout>
  );
}
