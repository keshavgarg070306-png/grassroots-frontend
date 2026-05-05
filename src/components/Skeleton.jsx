import React from 'react';
import './Skeleton.css';

export default function Skeleton({ type }) {
  const classes = `skeleton ${type}`;
  
  if (type === 'card') {
    return (
      <div className="skeleton-card">
        <div className="skeleton-line title" />
        <div className="skeleton-line text" />
        <div className="skeleton-line text short" />
      </div>
    );
  }

  if (type === 'hero') {
    return (
      <div className="skeleton-hero">
        <div className="skeleton-circle" />
        <div className="skeleton-group">
          <div className="skeleton-line title" />
          <div className="skeleton-line text" />
        </div>
      </div>
    );
  }

  return <div className={classes} />;
}
