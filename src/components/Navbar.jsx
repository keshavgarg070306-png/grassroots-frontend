import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sparkles, LogOut, Radio, User, Shield } from 'lucide-react';
import { Button, Badge } from './ui';

export default function Navbar({ onOpenCopilot }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <nav className="sticky top-0 z-40 w-full bg-[#0e0e16]/85 backdrop-blur-2xl border-b border-white/10 px-6 h-16 flex items-center justify-between">
      {/* Brand */}
      <div 
        onClick={() => navigate(user?.role === 'SCOUT' ? '/scout/dashboard' : '/athlete/dashboard')}
        className="flex items-center gap-2.5 cursor-pointer select-none group"
      >
        <div className="w-8 h-8 rounded-lg bg-[#00ff88]/10 border border-[#00ff88]/30 flex items-center justify-center text-[#00ff88] group-hover:shadow-[0_0_15px_rgba(0,255,136,0.4)] transition-all">
          <Radio size={18} />
        </div>
        <div className="flex flex-col">
          <span className="font-display font-bold text-lg text-white tracking-wider uppercase leading-none">
            GRASSROOTS <span className="text-[#00ff88]">RADAR</span>
          </span>
          <span className="text-[9px] text-gray-500 font-mono tracking-widest uppercase">
            AI Talent OS
          </span>
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-3">
        {/* AI Copilot Trigger */}
        <Button
          variant="glass"
          size="sm"
          onClick={onOpenCopilot}
          icon={Sparkles}
          className="border-[#00ff88]/30 text-[#00ff88] hover:bg-[#00ff88]/10"
        >
          AI Copilot
        </Button>

        {/* Live Grid Indicator */}
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[10px] font-mono text-gray-300">
          <span className="w-2 h-2 rounded-full bg-[#00ff88] animate-pulse" />
          <span>GRID LIVE</span>
        </div>

        {/* User Pill */}
        {user ? (
          <div className="flex items-center gap-2 pl-2 border-l border-white/10">
            <div className="flex flex-col items-end">
              <span className="text-xs font-bold text-white font-display leading-tight">{user.name}</span>
              <span className="text-[10px] font-mono text-[#00ff88] uppercase">{user.role}</span>
            </div>
            <button
              onClick={logout}
              title="Sign Out"
              className="w-8 h-8 rounded-lg bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-400 border border-white/10 hover:border-red-500/30 flex items-center justify-center transition-all cursor-pointer"
            >
              <LogOut size={14} />
            </button>
          </div>
        ) : (
          <Button size="sm" onClick={() => navigate('/login')}>
            Sign In
          </Button>
        )}
      </div>
    </nav>
  );
}
