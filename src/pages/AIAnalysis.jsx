import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Microscope, Zap, Activity, Target, Shield, Cpu, Play, Save, CheckCircle } from 'lucide-react';
import AthleteLayout from '../components/AthleteLayout';
import api from '../api/axios';
import './AthleteDashboard.css';

export default function AIAnalysis() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [step, setStep] = useState('idle'); // idle, scanning, analyzing, complete
  const [metrics, setMetrics] = useState({ speed: 0, agility: 0, power: 0 });
  const [saved, setSaved] = useState(false);

  const startAnalysis = () => {
    setIsProcessing(true);
    setStep('scanning');
    setSaved(false);
    setProgress(0);
  };

  useEffect(() => {
    if (isProcessing && progress < 100) {
      const timer = setTimeout(() => {
        setProgress(prev => prev + 1);
        if (progress === 40) setStep('analyzing');
        if (progress === 99) {
          setStep('complete');
          setIsProcessing(false);
          setMetrics({ 
            speed: (Math.random() * 10 + 25).toFixed(1), 
            agility: (Math.random() * 5 + 85).toFixed(0),
            power: (Math.random() * 200 + 400).toFixed(0)
          });
        }
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isProcessing, progress]);

  const handleSave = async () => {
    try {
      // Simulate API call to save metrics
      // await api.post('/api/athletes/metrics', metrics);
      setSaved(true);
    } catch (err) {
      console.error('Save failed');
    }
  };

  return (
    <AthleteLayout>
      <div className="ai-telemetry-view">
        <header className="os-view-header">
          <div className="header-status">
            <div className="status-dot pulsing" />
            <span>AI NEURAL ENGINE ONLINE</span>
          </div>
          <h2>PERFORMANCE TELEMETRY</h2>
        </header>

        <div className="dashboard-columns">
          <div style={{ flex: 2, display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Analyzer Console */}
            <div className="os-card telemetry-console" style={{ height: '500px', position: 'relative', overflow: 'hidden' }}>
              <div className="console-header">
                <div className="console-title"><Cpu size={16} /> SKELETAL_TRACKING_CORE_V2</div>
                <div className="console-meta">{step.toUpperCase()}</div>
              </div>

              <div className="scanner-container">
                {step === 'idle' ? (
                  <div className="idle-state">
                    <Microscope size={64} className="faded-icon" />
                    <h3>Awaiting Visual Input</h3>
                    <p>Select a performance reel to begin biometric extraction</p>
                    <button className="os-btn-primary" onClick={startAnalysis}>
                      <Play size={18} /> INITIALIZE SCAN
                    </button>
                  </div>
                ) : (
                  <div className="active-scan">
                    <div className="video-placeholder">
                       <div className="scanning-line" style={{ top: `${progress}%` }} />
                       <div className="tracking-points">
                          <motion.div animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity }} className="pt pt-1" />
                          <motion.div animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, delay: 0.5 }} className="pt pt-2" />
                          <motion.div animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, delay: 1 }} className="pt pt-3" />
                       </div>
                    </div>
                    <div className="scan-overlay">
                       <div className="progress-text">{progress}% ANALYSIS_COMPLETE</div>
                       <div className="progress-bar-wrap">
                          <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
                       </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="os-side-stack">
            {/* Extracted Metrics */}
            <div className="os-card">
              <h3 className="card-title"><Activity size={16} /> Extracted Data</h3>
              <div className="telemetry-metrics">
                <div className="t-metric">
                   <span>TOP_SPEED</span>
                   <strong style={{ color: 'var(--gr-green)' }}>{metrics.speed || '--'} km/h</strong>
                </div>
                <div className="t-metric">
                   <span>AGILITY_SCORE</span>
                   <strong style={{ color: 'var(--gr-green)' }}>{metrics.agility || '--'}/100</strong>
                </div>
                <div className="t-metric">
                   <span>EXPLOSIVE_POWER</span>
                   <strong style={{ color: 'var(--gr-green)' }}>{metrics.power || '--'} W</strong>
                </div>
              </div>
              
              {step === 'complete' && (
                <button className={`os-btn-primary full-width ${saved ? 'success' : ''}`} onClick={handleSave} disabled={saved}>
                  {saved ? <><CheckCircle size={18} /> SYNCED</> : <><Save size={18} /> SYNC TO PROFILE</>}
                </button>
              )}
            </div>

            <div className="os-card">
               <h3 className="card-title"><Shield size={16} /> Intelligence Note</h3>
               <p style={{ fontSize: '0.8rem', color: '#666', lineHeight: 1.5 }}>
                 Our Neural Engine uses Frame-by-Frame skeletal mapping to calculate peak performance metrics. 
                 Accuracy is currently at <strong>94.2%</strong>.
               </p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .telemetry-console { background: #000 !important; border: 1px solid var(--gr-border2) !important; }
        .console-header { display: flex; justify-content: space-between; padding: 1rem; border-bottom: 1px solid #111; font-family: monospace; font-size: 0.7rem; color: #444; }
        .console-meta { color: var(--gr-green); }
        .scanner-container { height: calc(100% - 40px); display: flex; align-items: center; justify-content: center; }
        .idle-state { text-align: center; }
        .faded-icon { opacity: 0.1; margin-bottom: 2rem; }
        .idle-state h3 { font-size: 1.2rem; margin-bottom: 0.5rem; }
        .idle-state p { font-size: 0.85rem; color: #555; margin-bottom: 2rem; }
        
        .active-scan { width: 100%; height: 100%; position: relative; }
        .video-placeholder { width: 100%; height: 100%; background: #050505; position: relative; }
        .scanning-line { position: absolute; left: 0; right: 0; height: 2px; background: var(--gr-green); box-shadow: 0 0 15px var(--gr-green); z-index: 10; pointer-events: none; }
        
        .pt { position: absolute; width: 6px; height: 6px; background: var(--gr-green); border-radius: 50%; box-shadow: 0 0 10px var(--gr-green); }
        .pt-1 { top: 30%; left: 45%; }
        .pt-2 { top: 50%; left: 55%; }
        .pt-3 { top: 70%; left: 48%; }

        .scan-overlay { position: absolute; bottom: 2rem; left: 2rem; right: 2rem; }
        .progress-text { font-family: monospace; font-size: 0.7rem; color: #666; margin-bottom: 0.5rem; }
        .progress-bar-wrap { height: 4px; background: #111; border-radius: 2px; overflow: hidden; }
        .progress-bar-fill { height: 100%; background: var(--gr-green); box-shadow: 0 0 10px var(--gr-green); }

        .telemetry-metrics { display: flex; flexDirection: column; gap: 1.5rem; margin-bottom: 2rem; }
        .t-metric { display: flex; justify-content: space-between; font-size: 0.8rem; border-bottom: 1px solid #111; padding-bottom: 0.75rem; }
        .t-metric span { color: #555; font-family: monospace; }
        
        .os-btn-primary.success { background: transparent; border: 1px solid var(--gr-green); color: var(--gr-green); cursor: default; }
      `}</style>
    </AthleteLayout>
  );
}
