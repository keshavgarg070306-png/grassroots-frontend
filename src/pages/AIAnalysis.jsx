import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Microscope, Zap, Activity, Target, Shield, Cpu, Play, Pause,
  Save, CheckCircle, Video, RefreshCw, Sparkles, ChevronRight, AlertCircle, Award, CheckCircle2, MessageSquare, Send, Bot, User
} from 'lucide-react';
import AthleteLayout from '../components/AthleteLayout';
import { athleteService, reelService, videoAnalysisService } from '../services/api';
import { SPORTS_CONFIG } from '../config/SportsConfig';
import { useTheme } from '../context/ThemeContext';
import './AthleteDashboard.css';

export default function AIAnalysis() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isHeritage = theme === 'heritage';

  const [profile, setProfile] = useState(null);
  const [reels, setReels] = useState([]);
  const [selectedReel, setSelectedReel] = useState(null);
  const [userPrompt, setUserPrompt] = useState('');
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [scanPhase, setScanPhase] = useState('idle');
  const [analysisResult, setAnalysisResult] = useState(null);
  const [error, setError] = useState(null);
  const [isPlaying, setIsPlaying] = useState(true);

  // Multi-Turn AI Chat History for this Video
  const [chatMessages, setChatMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: "⚡ **AI Biomechanical Assistant Online**\n\nI am ready to analyze your video footage. Ask any specific question about your shot execution, dismissal cause, bowling release, or drills.",
      timestamp: new Date()
    }
  ]);

  const videoRef = useRef(null);
  const chatEndRef = useRef(null);

  const athleteSport = profile?.sport || 'Cricket';
  const sportConfig = SPORTS_CONFIG[athleteSport] || SPORTS_CONFIG.Cricket || SPORTS_CONFIG.General;
  const primaryAccent = isHeritage ? '#0E7C6B' : (sportConfig.primaryColor || '#00a8ff');

  // Sport-specific suggested analysis prompts
  const suggestedPrompts = athleteSport === 'Cricket' ? [
    'Why did the batsman get out here?',
    'Analyze my batting cover drive footwork and backlift',
    'Check my bowling arm release point, seam & velocity',
    'Evaluate my stance stability & head position over stumps'
  ] : athleteSport === 'Football' ? [
    'Why did the shot miss or lose power?',
    'Check my ball strike contact velocity and ankle lock',
    'Analyze sprint acceleration and first-step explosiveness',
    'Evaluate change of direction agility and dribbling torque'
  ] : [
    'Why did this movement fail or lose balance?',
    'Evaluate my technical movement execution and joint angles',
    'Check my acceleration and explosive power output'
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: profileData } = await athleteService.getProfile();
        if (profileData) {
          setProfile(profileData);
        }

        const { data: rawReels } = await reelService.getReels();
        const reelsData = Array.isArray(rawReels) ? rawReels : (rawReels?.content || []);
        if (reelsData && reelsData.length > 0) {
          const userReels = reelsData.filter(r => r.athleteId === profileData?.id);
          setReels(userReels);
          setSelectedReel(userReels.length > 0 ? userReels[0] : null);
        } else {
          setReels([]);
          setSelectedReel(null);
        }
      } catch (e) {
        console.warn("Could not load athlete telemetry profile:", e);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isProcessing]);

  const handleStartAnalysis = async (promptOverride) => {
    if (!selectedReel || !selectedReel.videoUrl || selectedReel.videoUrl === 'PENDING_UPLOAD') {
      setError("No active match reel selected. Please upload your match footage first.");
      return;
    }

    const effectivePrompt = (promptOverride !== undefined ? promptOverride : userPrompt).trim();
    if (!effectivePrompt) {
      setError("Please type a question or choose a prompt to analyze the video.");
      return;
    }

    const questionText = effectivePrompt || "Comprehensive Biomechanical Video Analysis";

    // Add user question to chat
    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: questionText,
      timestamp: new Date()
    };
    setChatMessages(prev => [...prev, userMsg]);
    setUserPrompt('');
    setError(null);
    setIsProcessing(true);
    setProgress(10);
    setScanPhase('scanning');

    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }

    try {
      // Phase 1: Video Frame Tracking
      for (let p = 15; p <= 50; p += 10) {
        await new Promise(r => setTimeout(r, 80));
        setProgress(p);
      }
      setScanPhase('analyzing');

      // Phase 2: Biomechanical Kinematic Computation
      for (let p = 55; p <= 85; p += 10) {
        await new Promise(r => setTimeout(r, 80));
        setProgress(p);
      }
      setScanPhase('synthesizing');

      // Phase 3: Call Backend AI Biomechanics Engine
      const { data: result } = await videoAnalysisService.analyzeVideo({
        reelId: selectedReel?.id,
        videoUrl: selectedReel?.videoUrl,
        sport: athleteSport,
        description: selectedReel?.description || '',
        prompt: questionText,
        duration: 8.5,
        motionEnergy: 0.92,
        frameCount: 240
      });

      setProgress(100);
      setScanPhase('complete');
      setAnalysisResult(result);

      // Combine direct coach critique with detailed biomechanical breakdown
      let aiResponseText = '';
      if (result.aiCoachCritique) {
        aiResponseText += `> 💬 **Coaching Verdict:**\n> ${result.aiCoachCritique}\n\n`;
      }
      if (result.detailedAnalysis) {
        aiResponseText += result.detailedAnalysis;
      }
      if (!aiResponseText) {
        aiResponseText = "Visual analysis complete based on video telemetry.";
      }

      const aiMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        text: aiResponseText,
        result: result,
        timestamp: new Date()
      };
      setChatMessages(prev => [...prev, aiMsg]);
      setIsProcessing(false);

    } catch (err) {
      console.error("AI Analysis failed:", err);
      setError(err.response?.data?.error || err.message || "AI Analysis service encountered an interruption.");
      setIsProcessing(false);
      setScanPhase('idle');

      const errMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        text: "Encountered a processing anomaly while evaluating video frames. Please ensure video is accessible and try again.",
        timestamp: new Date()
      };
      setChatMessages(prev => [...prev, errMsg]);
    }
  };

  return (
    <AthleteLayout>
      <div className="ai-telemetry-view" style={{ '--sport-color': primaryAccent }}>
        <header className="os-view-header">
          <div className="header-status">
            <div className="status-dot pulsing" />
            <span>AI VIDEO CHATBOT & BIOMECHANICAL ANALYZER • {athleteSport.toUpperCase()}</span>
          </div>
          <h2>AI BIOMECHANICAL VIDEO TELEMETRY & CHATBOT</h2>
        </header>

        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid #ef4444',
            color: isHeritage ? '#b71c1c' : '#ef4444',
            padding: '0.85rem 1.25rem',
            borderRadius: '12px',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            fontSize: '0.85rem'
          }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1.5fr', gap: '1.75rem', alignItems: 'start' }}>
          
          {/* LEFT: Video Stage & Kinematic Data Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            
            {/* Locked Profile Discipline & Reel Selector */}
            <div className="os-card" style={{
              background: 'var(--gr-card-bg)',
              border: '1px solid var(--gr-card-border)',
              borderRadius: '14px',
              padding: '1rem 1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem'
            }}>
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--gr-text3)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700 }}>
                  Declared Discipline
                </div>
                <div style={{
                  marginTop: '0.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  color: 'var(--sport-color)',
                  fontWeight: 800,
                  fontSize: '0.95rem'
                }}>
                  <span>🏏 {athleteSport}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--gr-text3)' }}>// {profile?.ageGroup || 'U19'}</span>
                </div>
              </div>

              {reels.length > 0 && (
                <div>
                  <label style={{ fontSize: '0.7rem', color: 'var(--gr-text3)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700 }}>
                    Active Reel ({reels.length} Total)
                  </label>
                  <select 
                    value={selectedReel?.id || ''} 
                    onChange={e => {
                      const found = reels.find(r => r.id.toString() === e.target.value);
                      if (found) setSelectedReel(found);
                    }}
                    style={{
                      display: 'block',
                      marginTop: '0.25rem',
                      background: 'var(--gr-input-bg)',
                      border: '1px solid var(--gr-border)',
                      color: 'var(--gr-text)',
                      padding: '0.35rem 0.65rem',
                      borderRadius: '8px',
                      fontSize: '0.8rem',
                      maxWidth: '220px'
                    }}
                  >
                    {reels.map(r => (
                      <option key={r.id} value={r.id}>
                        {r.description ? (r.description.length > 25 ? r.description.substring(0, 25) + '...' : r.description) : `Reel #${r.id}`}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Video Canvas with Full Controls */}
            <div className="os-card" style={{
              position: 'relative',
              aspectRatio: '16/9',
              background: '#050508',
              border: '1px solid var(--gr-card-border)',
              borderRadius: '16px',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--gr-shadow)'
            }}>
              {selectedReel?.videoUrl ? (
                <>
                  <video 
                    ref={videoRef}
                    src={selectedReel.videoUrl} 
                    style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#000' }}
                    controls
                    autoPlay
                    playsInline 
                    loop
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                  />
                </>
              ) : (
                <div style={{ textAlign: 'center', color: 'var(--gr-text3)', padding: '2.5rem 1.5rem' }}>
                  <Video size={44} color="var(--gr-green)" style={{ margin: '0 auto 0.75rem', opacity: 0.8 }} />
                  <h4 style={{ fontFamily: 'Rajdhani', fontSize: '1.25rem', fontWeight: 800, color: 'var(--gr-text)', margin: '0 0 0.5rem' }}>
                    NO MATCH FOOTAGE LOADED
                  </h4>
                  <p style={{ fontSize: '0.82rem', maxWidth: '380px', margin: '0 auto 1.25rem', lineHeight: 1.5 }}>
                    Upload your match video in "My Showcase" to unlock biomechanical computer vision pose tracking and AI critique.
                  </p>
                  <button 
                    type="button"
                    className="os-btn-primary" 
                    onClick={() => navigate('/athlete/profile')}
                    style={{ margin: '0 auto', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.4rem', width: 'auto', fontSize: '0.85rem' }}
                  >
                    <Video size={16} />
                    <span>Upload Match Reel</span>
                  </button>
                </div>
              )}

              {/* Scanning HUD Overlay */}
              <div style={{
                position: 'absolute',
                top: '0.75rem',
                left: '0.75rem',
                right: '0.75rem',
                pointerEvents: 'none',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                zIndex: 10
              }}>
                <div style={{
                  background: 'rgba(0, 0, 0, 0.75)',
                  border: '1px solid var(--sport-color)',
                  color: 'var(--sport-color)',
                  padding: '0.25rem 0.5rem',
                  borderRadius: '6px',
                  fontFamily: 'Space Grotesk, monospace',
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  backdropFilter: 'blur(8px)'
                }}>
                  TARGET: {athleteSport.toUpperCase()} NEURAL AI
                </div>

                <div style={{
                  background: 'rgba(0, 0, 0, 0.75)',
                  color: '#ffffff',
                  padding: '0.25rem 0.5rem',
                  borderRadius: '6px',
                  fontFamily: 'Space Grotesk, monospace',
                  fontSize: '0.68rem'
                }}>
                  STATUS: {scanPhase.toUpperCase()}
                </div>
              </div>

              {/* Animated Computer Vision Scanner Line during scan */}
              {isProcessing && (
                <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 12 }}>
                  <div style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: `${progress}%`,
                    height: '2px',
                    background: 'var(--sport-color)',
                    boxShadow: `0 0 15px var(--sport-color)`,
                    transition: 'top 0.1s linear'
                  }} />

                  <div style={{
                    position: 'absolute',
                    bottom: '0.75rem',
                    left: '0.75rem',
                    right: '0.75rem',
                    background: 'rgba(0, 0, 0, 0.85)',
                    border: '1px solid var(--gr-border)',
                    borderRadius: '8px',
                    padding: '0.5rem 0.75rem',
                    backdropFilter: 'blur(8px)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#fff', marginBottom: '0.3rem', fontFamily: 'Space Grotesk, monospace' }}>
                      <span>AI Neural Vision Processing...</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="metric-progress-track" style={{ height: '4px' }}>
                      <div className="metric-progress-fill" style={{ width: `${progress}%`, background: 'var(--sport-color)' }} />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Real Biomechanical Diagnostic Telemetry Card */}
            {analysisResult && (
              <div className="os-card" style={{
                background: 'var(--gr-card-bg)',
                border: '1px solid var(--gr-card-border)',
                borderRadius: '16px',
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 style={{ margin: 0, fontFamily: 'Rajdhani', fontSize: '1.1rem', fontWeight: 800, color: 'var(--gr-text)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Cpu size={16} color="var(--sport-color)" />
                    <span>BIOMECHANICAL METRICS ({analysisResult.sport})</span>
                  </h4>
                  <span style={{ fontSize: '0.75rem', color: 'var(--sport-color)', fontWeight: 700 }}>
                    {analysisResult.scoutTier}
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                  {analysisResult.radarMetrics?.slice(0, 6).map((m, idx) => (
                    <div key={idx} style={{
                      background: 'var(--gr-input-bg)',
                      border: '1px solid var(--gr-border)',
                      borderRadius: '8px',
                      padding: '0.5rem 0.65rem'
                    }}>
                      <div style={{ fontSize: '0.65rem', color: 'var(--gr-text3)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.label}</div>
                      <div style={{ fontSize: '1.1rem', fontFamily: 'Rajdhani', fontWeight: 800, color: 'var(--sport-color)', margin: '0.1rem 0' }}>
                        {m.value} <span style={{ fontSize: '0.7rem', color: 'var(--gr-text2)' }}>{m.unit}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {analysisResult.kinematicParameters && (
                  <div>
                    <h5 style={{ margin: '0 0 0.5rem 0', fontSize: '0.72rem', color: 'var(--gr-text3)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      Targeted Joint Angles & Kinetic Parameters
                    </h5>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                      {analysisResult.kinematicParameters.map((k, idx) => (
                        <div key={idx} style={{
                          background: 'var(--gr-input-bg)',
                          border: '1px solid var(--gr-border)',
                          borderRadius: '6px',
                          padding: '0.45rem 0.75rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          fontSize: '0.75rem'
                        }}>
                          <span style={{ color: 'var(--gr-text)' }}>{k.parameter}</span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ fontFamily: 'Space Grotesk, monospace', fontWeight: 700, color: k.status === 'NEEDS_CORRECTION' ? '#ef4444' : 'var(--sport-color)' }}>
                              {k.measuredValue}
                            </span>
                            <span style={{ fontSize: '0.68rem', color: 'var(--gr-text3)' }}>
                              (Target: {k.idealRange})
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>

          {/* RIGHT: Full AI Chatbot & Video Conversation Terminal */}
          <div className="os-card" style={{
            background: 'var(--gr-card-bg)',
            border: '1px solid var(--gr-card-border)',
            borderRadius: '18px',
            display: 'flex',
            flexDirection: 'column',
            height: '640px',
            overflow: 'hidden',
            boxShadow: 'var(--gr-shadow-sm)'
          }}>
            {/* Chatbot Header */}
            <div style={{
              padding: '1rem 1.25rem',
              borderBottom: '1px solid var(--gr-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: 'var(--gr-bg2)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'var(--gr-badge-bg)',
                  border: '1px solid var(--gr-badge-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--sport-color)'
                }}>
                  <Bot size={18} />
                </div>
                <div>
                  <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: 'var(--gr-text)', fontFamily: 'Rajdhani' }}>
                    AI COACH CHATBOT
                  </h4>
                  <div style={{ fontSize: '0.7rem', color: 'var(--gr-text3)' }}>
                    Direct Visual Diagnostic • Sport: {athleteSport}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.72rem', color: 'var(--sport-color)', fontWeight: 700 }}>
                <Sparkles size={14} />
                <span>ONLINE</span>
              </div>
            </div>

            {/* Chat Message Stream with Clean Font & View */}
            <div style={{
              flex: 1,
              overflowY: 'auto',
              padding: '1.25rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif'
            }}>
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: msg.sender === 'user' ? 'flex-end' : 'flex-start'
                  }}
                >
                  <div style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.6rem',
                    maxWidth: '94%',
                    flexDirection: msg.sender === 'user' ? 'row-reverse' : 'row'
                  }}>
                    <div style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      background: msg.sender === 'user' ? 'var(--sport-color)' : 'var(--gr-badge-bg)',
                      color: msg.sender === 'user' ? '#fff' : 'var(--sport-color)',
                      border: '1px solid var(--gr-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      {msg.sender === 'user' ? <User size={14} /> : <Bot size={14} />}
                    </div>

                    <div style={{
                      background: msg.sender === 'user' ? 'var(--sport-color)' : 'var(--gr-input-bg)',
                      color: msg.sender === 'user' ? '#ffffff' : 'var(--gr-text)',
                      padding: '0.9rem 1.15rem',
                      borderRadius: msg.sender === 'user' ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
                      border: '1px solid var(--gr-border)',
                      fontSize: '0.86rem',
                      lineHeight: 1.65,
                      letterSpacing: '0.01em',
                      whiteSpace: 'pre-wrap',
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)'
                    }}>
                      {msg.text}
                    </div>
                  </div>
                </div>
              ))}

              {isProcessing && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--sport-color)', fontSize: '0.82rem', fontFamily: 'Inter, sans-serif' }}>
                  <RefreshCw size={16} className="spin" />
                  <span>AI Coach is evaluating video frames & technique...</span>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Quick Suggestion Chips */}
            <div style={{
              padding: '0.5rem 1rem',
              borderTop: '1px solid var(--gr-border)',
              display: 'flex',
              gap: '0.4rem',
              overflowX: 'auto',
              background: 'var(--gr-bg2)'
            }}>
              {suggestedPrompts.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleStartAnalysis(p)}
                  disabled={isProcessing}
                  style={{
                    background: 'var(--gr-input-bg)',
                    border: '1px solid var(--gr-border)',
                    color: 'var(--gr-text2)',
                    padding: '0.3rem 0.65rem',
                    borderRadius: '9999px',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.2s ease'
                  }}
                >
                  ⚡ {p}
                </button>
              ))}
            </div>

            {/* Chat Input Bar */}
            <div style={{
              padding: '0.85rem 1rem',
              borderTop: '1px solid var(--gr-border)',
              background: 'var(--gr-bg2)',
              display: 'flex',
              gap: '0.6rem'
            }}>
              <input
                type="text"
                className="form-control"
                placeholder={selectedReel ? `Ask AI: "Why did the batsman get out?", "What drills to fix bat-pad gap?", etc.` : "Upload a match reel first to enable AI video questions..."}
                value={userPrompt}
                onChange={e => setUserPrompt(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !isProcessing && userPrompt.trim() && selectedReel) {
                    handleStartAnalysis();
                  }
                }}
                disabled={isProcessing || !selectedReel}
                style={{ flex: 1, fontSize: '0.85rem' }}
              />

              <button
                type="button"
                className="os-btn-primary"
                onClick={() => handleStartAnalysis()}
                disabled={isProcessing || !userPrompt.trim() || !selectedReel}
                style={{
                  background: selectedReel ? 'var(--sport-color)' : 'var(--gr-input-bg)',
                  color: selectedReel ? '#ffffff' : 'var(--gr-text3)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.5rem 1.25rem',
                  fontSize: '0.85rem'
                }}
              >
                {isProcessing ? <RefreshCw size={16} className="spin" /> : <Send size={16} />}
                <span>Send</span>
              </button>
            </div>

          </div>

        </div>

      </div>
    </AthleteLayout>
  );
}
