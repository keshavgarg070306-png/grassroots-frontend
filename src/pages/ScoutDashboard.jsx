import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { motion, AnimatePresence } from 'framer-motion';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
  Search, Filter, MapPin, Activity, Shield, Zap, 
  Eye, RefreshCw, AlertCircle, Bookmark, ExternalLink, User, Check, UserPlus, UserCheck, MessageSquare, Send
} from 'lucide-react';
import ScoutLayout from '../components/ScoutLayout';
import { scoutService, connectionService, userService } from '../services/api';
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
  const [shortlistedIds, setShortlistedIds] = useState(new Set());
  const [followedIds, setFollowedIds] = useState(new Set());
  const [connectedIds, setConnectedIds] = useState(new Set());
  
  const [filters, setFilters] = useState({ 
    sport: '', 
    position: '',
    state: '', 
    city: '',
    ageGroup: '',
    query: ''
  });
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState(null);
  const [connectingId, setConnectingId] = useState(null);

  const sports = ["Cricket", "Football", "Basketball", "Badminton", "Athletics"];
  const states = ["Maharashtra", "Punjab", "Kerala", "Haryana", "Delhi", "Tamil Nadu", "Karnataka", "Uttar Pradesh", "West Bengal", "Gujarat"];

  const fetchInitialData = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch map pins
      const { data: pins } = await scoutService.getMapPins();
      setMapPins(pins || []);

      // 2. Fetch shortlist IDs & connections
      const [listRes, connRes] = await Promise.allSettled([
        scoutService.getShortlist(),
        connectionService.getMyConnections()
      ]);

      if (listRes.status === 'fulfilled') {
        setShortlistedIds(new Set((listRes.value.data || []).map(item => item.athleteId)));
      }
      if (connRes.status === 'fulfilled') {
        setConnectedIds(new Set((connRes.value.data || []).map(c => c.athleteId)));
      }

      // 3. Search initial batch
      await handleSearch();
    } catch (err) {
      setError("Satellite telemetry offline. Failed to establish initial handshake.");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const handleSearch = async () => {
    setSearching(true);
    setError(null);
    try {
      const params = {};
      if (filters.sport) params.sport = filters.sport;
      if (filters.position) params.position = filters.position;
      if (filters.state) params.state = filters.state;
      if (filters.city) params.city = filters.city;
      if (filters.ageGroup) params.ageGroup = filters.ageGroup;
      if (filters.query) params.query = filters.query;

      const { data } = await scoutService.searchAthletes(params);
      const list = data.content || data || [];
      setAthletes(list);

      const followed = new Set();
      list.forEach(a => {
        if (a.followedByMe) followed.add(a.userId);
      });
      setFollowedIds(followed);
    } catch (err) {
      console.error(err);
      setError("Search request failed. Intelligence network could not resolve athlete nodes.");
    } finally {
      setSearching(false);
      setLoading(false);
    }
  };

  const handleToggleShortlist = async (athleteId) => {
    const isShortlisted = shortlistedIds.has(athleteId);
    const updated = new Set(shortlistedIds);

    if (isShortlisted) {
      updated.delete(athleteId);
    } else {
      updated.add(athleteId);
    }
    setShortlistedIds(updated);

    try {
      if (isShortlisted) {
        await scoutService.removeShortlist(athleteId);
      } else {
        await scoutService.shortlist(athleteId);
      }
    } catch (err) {
      setShortlistedIds(shortlistedIds);
      console.error("Shortlist operation failed:", err);
    }
  };

  const handleToggleFollow = async (userId) => {
    if (!userId) return;
    const isFollowed = followedIds.has(userId);
    const updated = new Set(followedIds);
    if (isFollowed) {
      updated.delete(userId);
    } else {
      updated.add(userId);
    }
    setFollowedIds(updated);

    try {
      if (isFollowed) {
        await userService.unfollowUser(userId);
      } else {
        await userService.followUser(userId);
      }
    } catch (err) {
      setFollowedIds(followedIds);
    }
  };

  const handleSendConnection = async (athlete) => {
    const targetUserId = athlete.userId;
    if (!targetUserId || connectedIds.has(targetUserId)) return;
    try {
      setConnectingId(athlete.id);
      await connectionService.sendRequest(targetUserId, `Scouting connection request for ${athlete.name}.`);
      setConnectedIds(prev => new Set([...prev, targetUserId]));
      alert(`Connection request sent to ${athlete.name}! Once accepted, direct messaging will unlock.`);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to send connection request.');
    } finally {
      setConnectingId(null);
    }
  };

  return (
    <ScoutLayout>
      <div className="scout-dashboard-split">
        {/* --- Left Panel: Satellite Map --- */}
        <section className="dashboard-map-panel">
          <div className="panel-overlay-header">
            <div className="header-status">
              <div className="status-dot pulsing" />
              <span>LIVE SATELLITE DISCOVERY FEED: ACTIVE</span>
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
                  <div style={{ padding: '0.5rem', color: '#000' }}>
                    <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#008855' }}>{pin.sport}</span>
                    <h4 style={{ margin: '0.2rem 0' }}>{pin.name}</h4>
                    <p style={{ margin: 0, fontSize: '0.75rem' }}>{pin.city}, {pin.ageGroup}</p>
                    <button 
                      style={{ marginTop: '0.5rem', background: '#000', color: '#fff', border: 'none', padding: '0.3rem 0.6rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem' }} 
                      onClick={() => navigate(`/scout/athlete/${pin.id}`)}
                    >
                      View Dossier
                    </button>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </section>

        {/* --- Right Panel: Search Filters & Athlete Grid --- */}
        <aside className="dashboard-data-panel">
          
          {/* Filter Card */}
          <div className="filter-card">
            <div className="filter-header-row">
              <h3 className="filter-heading">
                <Filter size={18} color="var(--gr-green)" />
                <span>TARGET PARAMETERS</span>
              </h3>
              <span style={{ fontSize: '0.72rem', color: 'var(--gr-green)', fontWeight: 700, fontFamily: 'Space Grotesk, monospace' }}>
                {athletes.length} NODES FOUND
              </span>
            </div>
            
            <div className="filter-controls-grid">
              <div className="filter-item" style={{ gridColumn: 'span 2' }}>
                <label>Search Athlete</label>
                <input 
                  type="text"
                  placeholder="Search by name or @username..."
                  value={filters.query}
                  onChange={e => setFilters({...filters, query: e.target.value})}
                  style={{
                    background: 'var(--gr-input-bg)',
                    border: '1px solid var(--gr-border)',
                    borderRadius: '8px',
                    padding: '0.45rem 0.75rem',
                    color: '#fff',
                    fontSize: '0.85rem',
                    outline: 'none',
                    width: '100%'
                  }}
                />
              </div>

              <div className="filter-item">
                <label>Discipline</label>
                <select value={filters.sport} onChange={e => setFilters({...filters, sport: e.target.value})}>
                  <option value="">ALL SPORTS</option>
                  {sports.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div className="filter-item">
                <label>Position</label>
                <input 
                  type="text"
                  placeholder="e.g. Striker, Batsman..."
                  value={filters.position}
                  onChange={e => setFilters({...filters, position: e.target.value})}
                  style={{
                    background: 'var(--gr-input-bg)',
                    border: '1px solid var(--gr-border)',
                    borderRadius: '8px',
                    padding: '0.45rem 0.75rem',
                    color: '#fff',
                    fontSize: '0.85rem',
                    outline: 'none',
                    width: '100%'
                  }}
                />
              </div>

              <div className="filter-item">
                <label>Sector (State)</label>
                <select value={filters.state} onChange={e => setFilters({...filters, state: e.target.value})}>
                  <option value="">NATIONAL</option>
                  {states.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div className="filter-item">
                <label>Bracket</label>
                <select value={filters.ageGroup} onChange={e => setFilters({...filters, ageGroup: e.target.value})}>
                  <option value="">ALL AGES</option>
                  <option value="U16">U16</option>
                  <option value="U17">U17</option>
                  <option value="U19">U19</option>
                  <option value="U23">U23</option>
                  <option value="SENIOR">SENIOR</option>
                </select>
              </div>
            </div>

            <button className="btn-execute-search" onClick={handleSearch} disabled={searching}>
              {searching ? (
                <>
                  <RefreshCw size={16} className="spin" />
                  <span>ANALYZING GRID...</span>
                </>
              ) : (
                <>
                  <Search size={16} />
                  <span>EXECUTE SEARCH</span>
                </>
              )}
            </button>
          </div>

          {/* Athletes List */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--gr-text3)' }}>
              <RefreshCw size={32} className="spin" style={{ margin: '0 auto 1rem', color: 'var(--gr-green)' }} />
              <p>Syncing Grassroots Intelligence Grid...</p>
            </div>
          ) : error ? (
            <div style={{
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid #ef4444',
              color: '#ef4444',
              padding: '1.5rem',
              borderRadius: '14px',
              textAlign: 'center'
            }}>
              <AlertCircle size={32} style={{ margin: '0 auto 0.5rem' }} />
              <p>{error}</p>
            </div>
          ) : athletes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--gr-text3)' }}>
              <User size={42} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
              <p>No athlete nodes match the selected filter parameters.</p>
            </div>
          ) : (
            <div className="scout-athlete-feed">
              {athletes.map((athlete) => {
                const isShortlisted = shortlistedIds.has(athlete.id);
                const isFollowed = followedIds.has(athlete.userId);
                const isConnected = connectedIds.has(athlete.userId);

                return (
                  <motion.div 
                    key={athlete.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="scout-prospect-card"
                  >
                    <div className="prospect-card-top">
                      <div>
                        <h4 className="prospect-title-name">{athlete.name}</h4>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.2rem' }}>
                          <span className="prospect-sport-pill">{athlete.sport}</span>
                          {athlete.position && (
                            <span style={{ fontSize: '0.7rem', color: 'var(--gr-text3)', background: 'rgba(255,255,255,0.06)', padding: '0.1rem 0.4rem', borderRadius: 4 }}>
                              {athlete.position}
                            </span>
                          )}
                        </div>
                        {athlete.username && (
                          <span style={{ fontSize: '0.75rem', color: 'var(--gr-green)', display: 'block', marginTop: '0.2rem' }}>
                            @{athlete.username}
                          </span>
                        )}
                      </div>
                      <div className="prospect-avatar-circle">
                        {athlete.name ? athlete.name.charAt(0).toUpperCase() : 'A'}
                      </div>
                    </div>

                    <div className="prospect-details-list">
                      <div className="prospect-detail-item">
                        <MapPin size={13} color="var(--gr-green)" />
                        <span>{athlete.city || 'India'}, {athlete.state || 'National Grid'}</span>
                      </div>
                      <div className="prospect-detail-item">
                        <Activity size={13} color="var(--gr-green)" />
                        <span>Age Bracket: {athlete.ageGroup}</span>
                      </div>
                      {(athlete.postsCount > 0 || athlete.followersCount > 0) && (
                        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', color: 'var(--gr-text2)', paddingTop: '0.25rem' }}>
                          <span><strong>{athlete.postsCount || 0}</strong> Posts</span>
                          <span><strong>{athlete.followersCount || 0}</strong> Followers</span>
                        </div>
                      )}
                    </div>

                    <div className="prospect-actions-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.4rem' }}>
                      <button 
                        className={`btn-card-action ${isShortlisted ? 'shortlisted' : ''}`}
                        onClick={() => handleToggleShortlist(athlete.id)}
                        title={isShortlisted ? "Saved in Watchlist" : "Save to Watchlist"}
                      >
                        <Bookmark size={13} fill={isShortlisted ? "var(--gr-green)" : "none"} />
                        <span>{isShortlisted ? 'Saved' : 'Save'}</span>
                      </button>

                      <button 
                        className={`btn-card-action ${isFollowed ? 'shortlisted' : ''}`}
                        onClick={() => handleToggleFollow(athlete.userId)}
                        title={isFollowed ? "Unfollow" : "Follow Athlete"}
                      >
                        {isFollowed ? <UserCheck size={13} /> : <UserPlus size={13} />}
                        <span>{isFollowed ? 'Following' : 'Follow'}</span>
                      </button>

                      <button 
                        className={`btn-card-action ${isConnected ? 'shortlisted' : ''}`}
                        onClick={() => handleSendConnection(athlete)}
                        disabled={isConnected || connectingId === athlete.id}
                        title={isConnected ? "Connection Requested" : "Send Connection Request"}
                      >
                        {connectingId === athlete.id ? (
                          <RefreshCw size={13} className="spin" />
                        ) : isConnected ? (
                          <Check size={13} />
                        ) : (
                          <Send size={13} />
                        )}
                        <span>{isConnected ? 'Sent' : 'Connect'}</span>
                      </button>

                      <button 
                        className="btn-card-action primary"
                        onClick={() => navigate(`/scout/athlete/${athlete.id}`)}
                        title="View Full Profile Dossier"
                      >
                        <ExternalLink size={13} />
                        <span>Dossier</span>
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

        </aside>
      </div>
    </ScoutLayout>
  );
}
