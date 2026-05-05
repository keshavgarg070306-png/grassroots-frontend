import React from 'react';
import { motion } from 'framer-motion';
import './SystemPulse.css';

const events = [
  "[INTEL] NEW PROSPECT VERIFIED IN KERALA SECTOR",
  "[SYSTEM] AI METRIC ENGINE ANALYZED REEL #1204",
  "[ALERT] SENIOR SCOUT ENGAGEMENT INCREASED +14%",
  "[INTEL] TOP BINS CHALLENGE: 45 NEW SUBMISSIONS",
  "[SYSTEM] DATABASE SYNC: 14,000 NODES ACTIVE",
  "[ALERT] SCOUT FROM MUMBAI CITY FC VIEWED PROFILE #82",
  "[INTEL] AGILITY TRENDS RISING IN PUNJAB REGION",
];

export default function SystemPulse() {
  return (
    <div className="system-pulse-ticker">
      <div className="pulse-label">LIVE_PULSE</div>
      <div className="ticker-track">
        <motion.div 
          className="ticker-content"
          animate={{ x: [0, -1000] }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        >
          {[...events, ...events].map((ev, i) => (
            <span key={i} className="pulse-event">{ev}</span>
          ))}
        </motion.div>
      </div>
      <div className="pulse-time">{new Date().toLocaleTimeString()} UTC</div>
    </div>
  );
}
