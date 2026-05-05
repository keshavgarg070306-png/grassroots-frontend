import React from 'react';
import { useLocation } from 'react-router-dom';
import './BackgroundEffect.css';

export default function BackgroundEffect() {
  const location = useLocation();
  const isScout = location.pathname.startsWith('/scout');
  
  return (
    <div className={`tactical-bg-layer ${isScout ? 'theme-scout' : 'theme-athlete'}`}>
      <div className="bg-dot-matrix" />
      <div className="bg-blobs">
        <div className="blob b1" />
        <div className="blob b2" />
      </div>
      <div className="bg-scan-line" />
      <div className="bg-noise" />
      <div className="bg-floating-nodes">
        <div className="node n1" />
        <div className="node n2" />
        <div className="node n3" />
        <div className="node n4" />
      </div>
    </div>
  );
}
