import React, { useState, useRef, useEffect } from 'react';
import Layout from '../components/Layout';
import VideoReel from '../components/VideoReel';
import './TalentFeed.css';

const MOCK_REELS = [
  {
    id: 1,
    athleteName: 'Ranjit Bajaj',
    position: 'Forward',
    rank: '#4 National',
    team: 'Punjab Academy',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-soccer-player-kicking-the-ball-in-the-field-34533-large.mp4',
    metrics: { velocity: '34.2 km/h', angle: '42.8 deg', force: '850 N', stability: '92%' },
    tags: ['EXPLOSIVE START', 'HIGH ACCURACY', 'PITCH VISION'],
    likes: '12.4K',
    comments: '842'
  },
  {
    id: 2,
    athleteName: 'Ishan Gupta',
    position: 'Midfielder',
    rank: '#1 Regional',
    team: 'Mumbai FC',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-football-player-performing-a-save-in-slow-motion-34535-large.mp4',
    metrics: { velocity: '28.5 km/h', angle: '15.2 deg', force: '620 N', stability: '98%' },
    tags: ['ELITE REFLEXES', 'COMMANDER', 'DISTRIBUTION'],
    likes: '8.1K',
    comments: '321'
  },
  {
    id: 3,
    athleteName: 'Sunil Chhetri (Mock)',
    position: 'Forward',
    rank: '#1 National',
    team: 'Bengaluru FC',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-man-playing-soccer-at-the-beach-2993-large.mp4',
    metrics: { velocity: '32.1 km/h', angle: '45.0 deg', force: '780 N', stability: '95%' },
    tags: ['LEGEND', 'SKIPPER', 'FINISHER'],
    likes: '1.2M',
    comments: '45K'
  }
];


export default function TalentFeed() {
  return (
    <Layout>
      <div className="talent-feed-container">
        <div className="reels-list">
          {MOCK_REELS.map((reel) => (
            <VideoReel key={reel.id} data={reel} />
          ))}
        </div>
      </div>
    </Layout>
  );
}
