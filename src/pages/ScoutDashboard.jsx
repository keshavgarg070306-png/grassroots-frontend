import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Search, Filter, MapPin, Trophy, Bookmark, 
  User, Check, UserPlus, UserCheck, MessageSquare, Send, RefreshCw, AlertCircle, Clock
} from 'lucide-react';
import ScoutLayout from '../components/ScoutLayout';
import ConnectModal from '../components/ConnectModal';
import { scoutService, connectionService, userService } from '../services/api';
import { Button, Badge, Input, Select } from '../components/ui';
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

const SPORT_OPTIONS = [
  { value: '', label: 'All Sports' },
  { value: 'Cricket', label: 'Cricket' },
  { value: 'Football', label: 'Football' },
  { value: 'Basketball', label: 'Basketball' },
  { value: 'Badminton', label: 'Badminton' },
  { value: 'Athletics', label: 'Athletics' },
  { value: 'Tennis', label: 'Tennis' },
  { value: 'Kabaddi', label: 'Kabaddi' },
  { value: 'Hockey', label: 'Hockey' }
];

const AGE_GROUP_OPTIONS = [
  { value: '', label: 'All Age Categories' },
  { value: 'U14', label: 'Under 14 (U14)' },
  { value: 'U16', label: 'Under 16 (U16)' },
  { value: 'U17', label: 'Under 17 (U17)' },
  { value: 'U19', label: 'Under 19 (U19)' },
  { value: 'U23', label: 'Under 23 (U23)' },
  { value: 'SENIOR', label: 'Senior Category' }
];

export default function ScoutDashboard() {
  const navigate = useNavigate();
  const [mapPins, setMapPins] = useState([]);
  const [athletes, setAthletes] = useState([]);
  const [shortlistedIds, setShortlistedIds] = useState(new Set());
  const [connectionsByUserId, setConnectionsByUserId] = useState({});
  const [connectTarget, setConnectTarget] = useState(null);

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

  const fetchInitialData = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: pins } = await scoutService.getMapPins();
      setMapPins(pins || []);

      const [listRes, connRes] = await Promise.allSettled([
        scoutService.getShortlist(),
        connectionService.getMyConnections()
      ]);

      if (listRes.status === 'fulfilled') {
        setShortlistedIds(new Set((listRes.value.data || []).map(item => item.athleteId)));
      }
      if (connRes.status === 'fulfilled') {
        const map = {};
        (connRes.value.data || []).forEach(c => {
          if (c.athleteId) map[c.athleteId] = c;
        });
        setConnectionsByUserId(map);
      }

      await handleSearch();
    } catch (err) {
      setError("Unable to load talent map data. Please check connection.");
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
    } catch (err) {
      console.error(err);
      setError("Search request failed. Please try again.");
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

  return (
    <ScoutLayout>
      <div className="scout-dashboard-split">
        {/* Left Panel: Geographic Talent Map */}
        <section className="dashboard-map-panel">
          <div className="panel-overlay-header">
            <div className="header-status">
              <span className="status-dot pulsing" />
              <span>Talent Map: {mapPins.length} Geocoded Athletes</span>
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
                  <div className="popup-card">
                    <span className="popup-sport">{pin.sport}</span>
                    <h4 className="popup-name">{pin.name}</h4>
                    <p className="popup-meta">{pin.city}, {pin.ageGroup}</p>
                    <button
                      className="popup-btn"
                      onClick={() => navigate(`/scout/athlete/${pin.id}`)}
                    >
                      View Profile
                    </button>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </section>

        {/* Right Panel: Discovery Filters & Athlete Roster */}
        <aside className="dashboard-data-panel">
          {/* Filter Card */}
          <div className="filter-card">
            <div className="filter-header-row">
              <h3 className="filter-heading">
                <Filter size={18} />
                <span>Discovery Filters</span>
              </h3>
              <span className="filter-count font-mono">
                {athletes.length} Athletes Found
              </span>
            </div>

            <div className="filter-controls-grid">
              <div className="filter-item">
                <Select 
                  label="Sport"
                  value={filters.sport}
                  onChange={e => setFilters({ ...filters, sport: e.target.value })}
                  options={SPORT_OPTIONS}
                />
              </div>

              <div className="filter-item">
                <Select 
                  label="Age Category"
                  value={filters.ageGroup}
                  onChange={e => setFilters({ ...filters, ageGroup: e.target.value })}
                  options={AGE_GROUP_OPTIONS}
                />
              </div>

              <div className="filter-item">
                <Input 
                  label="City or State"
                  placeholder="e.g. Chandigarh, Mumbai"
                  value={filters.city}
                  onChange={e => setFilters({ ...filters, city: e.target.value })}
                />
              </div>
            </div>

            <Button 
              variant="primary" 
              size="md"
              onClick={handleSearch} 
              disabled={searching}
            >
              {searching ? (
                <>
                  <RefreshCw size={15} className="spin" />
                  <span>Searching...</span>
                </>
              ) : (
                <>
                  <Search size={15} />
                  <span>Search Athletes</span>
                </>
              )}
            </Button>
          </div>

          {/* Athletes List */}
          {loading ? (
            <div className="scout-status-box">
              <RefreshCw size={32} className="spin text-accent" />
              <p>Loading athlete profiles...</p>
            </div>
          ) : error ? (
            <div className="scout-status-box error">
              <AlertCircle size={32} />
              <p>{error}</p>
            </div>
          ) : athletes.length === 0 ? (
            <div className="scout-status-box">
              <User size={40} className="empty-icon" />
              <p>No athletes found matching the selected filters.</p>
            </div>
          ) : (
            <div className="scout-athlete-feed">
              {athletes.map((athlete) => {
                const isShortlisted = shortlistedIds.has(athlete.id);
                const conn = connectionsByUserId[athlete.userId];
                const connStatus = conn?.status;
                return (
                  <div key={athlete.id} className="scout-prospect-card">
                    <div className="prospect-card-top">
                      <div>
                        <h4 className="prospect-title-name">{athlete.name}</h4>
                        <div className="prospect-badges-row">
                          <Badge variant="accent">{athlete.sport || 'Cricket'}</Badge>
                          {athlete.ageGroup && <Badge variant="secondary">{athlete.ageGroup}</Badge>}
                        </div>
                      </div>
                      <div className="prospect-avatar-circle">
                        {athlete.photoUrl ? (
                          <img src={athlete.photoUrl} alt="" className="prospect-avatar-img" />
                        ) : (
                          <span>{athlete.name ? athlete.name.charAt(0).toUpperCase() : 'A'}</span>
                        )}
                      </div>
                    </div>

                    <div className="prospect-details-list">
                      <div className="prospect-detail-item">
                        <MapPin size={13} />
                        <span>{[athlete.city, athlete.state].filter(Boolean).join(', ') || 'Location Unset'}</span>
                      </div>
                      {athlete.position && (
                        <div className="prospect-detail-item">
                          <Trophy size={13} />
                          <span>{athlete.position}</span>
                        </div>
                      )}
                    </div>

                    <div className="prospect-actions-row">
                      {connStatus === 'ACCEPTED' ? (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => navigate(conn.conversationId ? `/scout/messages?conversationId=${conn.conversationId}` : '/scout/messages')}
                        >
                          <MessageSquare size={14} />
                          <span>Message</span>
                        </Button>
                      ) : connStatus === 'PENDING' ? (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled
                          title="Waiting for athlete to accept your connection request"
                        >
                          <Clock size={14} />
                          <span>Pending</span>
                        </Button>
                      ) : (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => setConnectTarget({
                            userId: athlete.userId,
                            name: athlete.name,
                            sport: athlete.sport,
                          })}
                        >
                          <UserPlus size={14} />
                          <span>Connect</span>
                        </Button>
                      )}

                      <Button
                        variant={isShortlisted ? "primary" : "outline"}
                        size="sm"
                        onClick={() => handleToggleShortlist(athlete.id)}
                      >
                        <Bookmark size={14} fill={isShortlisted ? "currentColor" : "none"} />
                        <span>{isShortlisted ? 'Watchlisted' : 'Watchlist'}</span>
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/scout/athlete/${athlete.id}`)}
                      >
                        <User size={14} />
                        <span>Profile</span>
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </aside>
      </div>

      <ConnectModal
        isOpen={!!connectTarget}
        target={connectTarget}
        onClose={() => setConnectTarget(null)}
        onSuccess={(createdConn) => {
          if (createdConn?.athleteId) {
            setConnectionsByUserId(prev => ({
              ...prev,
              [createdConn.athleteId]: createdConn,
            }));
          }
        }}
      />
    </ScoutLayout>
  );
}
