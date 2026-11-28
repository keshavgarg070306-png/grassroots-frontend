import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Layout, User, Activity, Shield, Settings, ArrowRight } from 'lucide-react';
import './CommandPalette.css';

export default function CommandPalette({ isOpen, onClose }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  const commands = [
    { name: 'Go to Dashboard', icon: <Layout size={16} />, path: '/athlete/dashboard' },
    { name: 'View My Dossier', icon: <User size={16} />, path: '/athlete/profile' },
    { name: 'Run AI Performance Analysis', icon: <Activity size={16} />, path: '/athlete/performance' },
    { name: 'Browse Scout Network', icon: <Shield size={16} />, path: '/athlete/scout-network' },
    { name: 'System Settings', icon: <Settings size={16} />, path: '/athlete/settings' },
  ];

  const filteredCommands = commands.filter(c => 
    c.name.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const handleAction = (path) => {
    navigate(path);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="command-palette-overlay" onClick={onClose}>
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="command-palette-modal"
          onClick={e => e.stopPropagation()}
        >
          <div className="palette-search">
            <Search size={20} color="#444" />
            <input 
              ref={inputRef}
              type="text" 
              placeholder="Type a command or search..." 
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
            <span className="esc-tag">ESC</span>
          </div>

          <div className="palette-results">
            <div className="results-label">Quick Actions</div>
            {filteredCommands.length > 0 ? (
              filteredCommands.map((cmd, idx) => (
                <div 
                  key={idx} 
                  className="palette-item"
                  onClick={() => handleAction(cmd.path)}
                >
                  <div className="item-left">
                    <span className="item-icon">{cmd.icon}</span>
                    <span>{cmd.name}</span>
                  </div>
                  <ArrowRight size={14} className="item-arrow" />
                </div>
              ))
            ) : (
              <div className="palette-empty">No matching navigation options found</div>
            )}
          </div>

          <div className="palette-footer">
             <div className="footer-hint"><span>↑↓</span> to navigate</div>
             <div className="footer-hint"><span>↵</span> to execute</div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
