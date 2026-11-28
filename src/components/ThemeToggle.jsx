import React from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle() {
  const { theme, toggleTheme, THEMES } = useTheme();
  const isDark = theme === THEMES.DARK;

  return (
    <button
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? 'Heritage' : 'Broadcast'} theme`}
      title={isDark ? 'Switch to Heritage Light' : 'Switch to Broadcast Dark'}
      style={{
        position: 'relative',
        width: '52px',
        height: '28px',
        borderRadius: '14px',
        border: 'none',
        cursor: 'pointer',
        background: isDark
          ? 'linear-gradient(135deg, #1a1a2e 0%, #0e0e16 100%)'
          : 'linear-gradient(135deg, #F5F1E6 0%, #E8E0D0 100%)',
        boxShadow: isDark
          ? 'inset 0 1px 3px rgba(0,0,0,0.5), 0 0 8px rgba(0,255,136,0.15)'
          : 'inset 0 1px 3px rgba(0,0,0,0.1), 0 1px 4px rgba(0,0,0,0.08)',
        outline: 'none',
        padding: 0,
        transition: 'background 0.4s ease, box-shadow 0.4s ease',
        flexShrink: 0,
      }}
    >
      <motion.div
        layout
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        style={{
          position: 'absolute',
          top: '3px',
          left: isDark ? '3px' : '25px',
          width: '22px',
          height: '22px',
          borderRadius: '11px',
          background: isDark
            ? 'linear-gradient(135deg, #00ff88 0%, #00cc6a 100%)'
            : 'linear-gradient(135deg, #0E7C6B 0%, #0a6356 100%)',
          boxShadow: isDark
            ? '0 2px 8px rgba(0,255,136,0.4)'
            : '0 2px 8px rgba(14,124,107,0.35)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {isDark ? (
          <Moon size={12} color="#000" strokeWidth={2.5} />
        ) : (
          <Sun size={12} color="#fff" strokeWidth={2.5} />
        )}
      </motion.div>
    </button>
  );
}
