import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './TacticalMap.css';

// Fix for default marker icons in React
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Custom Radar Icon with Pulsing Effect
const createRadarIcon = (color = '#00a8ff') => {
  return L.divIcon({
    className: 'radar-marker-container',
    html: `<div class="radar-pulse" style="border-color: ${color}"></div>
           <div class="radar-dot" style="background: ${color}"></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15]
  });
};

export default function TacticalMap({ athletes }) {
  const indiaCenter = [20.5937, 78.9629];

  return (
    <div className="tactical-map-wrapper">
      <div className="map-hud-overlay">
        <div className="hud-label">SATELLITE_LINK_ESTABLISHED</div>
        <div className="hud-coords">SCANNING_GEOLOCATION...</div>
      </div>
      
      <MapContainer 
        center={indiaCenter} 
        zoom={5} 
        scrollWheelZoom={false}
        className="leaflet-tactical-container"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        
        {athletes.map(athlete => {
          if (!athlete.latitude || !athlete.longitude) return null;
          
          return (
            <Marker 
              key={athlete.id} 
              position={[athlete.latitude, athlete.longitude]}
              icon={createRadarIcon(athlete.sport === 'Football' ? '#00a8ff' : '#00ffc4')}
            >
              <Popup className="tactical-popup">
                <div className="popup-content">
                  <div className="popup-title">{athlete.name.toUpperCase()}</div>
                  <div className="popup-meta">{athlete.sport} | {athlete.city}</div>
                  <div className="popup-status">SIGNAL_LOCKED</div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
