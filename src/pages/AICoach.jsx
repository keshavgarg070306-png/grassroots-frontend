import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Cpu, AlertCircle, Award, Target, Flame, Database, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';
import AthleteLayout from '../components/AthleteLayout';
import api from '../api/axios';
import { useTheme } from '../context/ThemeContext';
import './AthleteDashboard.css';

export default function AICoach() {
  const { theme } = useTheme();
  const isHeritage = theme === 'heritage';

  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: "INITIATING SCOUTING COPILOT COGNITION... Online. I am your AI Scouting Copilot powered by Spring AI and PgVector. Ask me about athletes, metrics, regional comparisons, or shortlist queries with real-time database grounding.",
      sources: [],
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [activeSources, setActiveSources] = useState([]);
  const chatEndRef = useRef(null);

  const quickPrompts = [
    { label: "Top Football Prospects", text: "Show me top football players in the database" },
    { label: "Compare Athletes", text: "Compare athletes and performance metrics" },
    { label: "Check Shortlist", text: "What is my current shortlist status?" },
    { label: "Speed Leaderboard", text: "Which athlete has the highest speed metric?" }
  ];

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (textToSend) => {
    const text = textToSend || inputText;
    if (!text.trim() || isTyping) return;

    // Add user message
    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: text,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    try {
      // Build conversation history from previous turns
      const conversationHistory = messages.map(m => ({
        role: m.sender === 'user' ? 'USER' : 'ASSISTANT',
        content: m.text
      }));

      const res = await api.post('/api/copilot/query', {
        query: text,
        conversationHistory: conversationHistory
      });

      const data = res.data;
      const aiResponseText = data.answer || data.error || "No response received.";
      const sourcesUsed = data.sources || [];
      setActiveSources(sourcesUsed);

      const aiMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        text: aiResponseText,
        sources: sourcesUsed,
        toolCalls: data.toolCalls || [],
        cost: data.estimatedCostUsd,
        tokens: data.tokenUsage,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      console.error("Copilot request error:", err);
      const errorMsg = err.response?.data?.error || err.message || "Failed to reach AI Copilot backend.";
      const aiMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        text: `Error: ${errorMsg}`,
        sources: [],
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <AthleteLayout>
      <div className="os-ai-coach">
        <header className="os-view-header">
          <div className="header-status">
            <div className="status-dot pulsing" />
            <span>AI COPILOT COGNITION v3.0</span>
          </div>
          <h2>AI SCOUTING COPILOT</h2>
        </header>

        <div className="dashboard-columns" style={{ marginTop: '2rem', height: 'calc(100vh - 220px)', gap: '2rem' }}>
          {/* Left panel: Live Grounding & Vector Telemetry */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div className="os-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem', background: 'var(--gr-card-bg)', border: '1px solid var(--gr-card-border)', borderRadius: '18px', padding: '1.75rem', boxShadow: 'var(--gr-shadow-sm)' }}>
              <h3 className="card-title"><Cpu size={16} color="var(--gr-green)" /> Agentic RAG Pipeline</h3>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--gr-green)', fontSize: '0.8rem', background: 'var(--gr-badge-bg)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--gr-badge-border)' }}>
                <CheckCircle2 size={20} />
                <span>Spring AI + PgVector vector indexing is ACTIVE. Tool-calling telemetry engaged.</span>
              </div>
              
              <div style={{ marginTop: '1rem' }}>
                <h4 style={{ fontSize: '0.8rem', color: 'var(--gr-text)', marginBottom: '1rem', fontWeight: 700, letterSpacing: '1px' }}>GROUNDED TOOL CAPABILITIES</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.8rem', color: 'var(--gr-text2)' }}>
                    <Database size={14} color="var(--gr-green)" />
                    <span>searchAthletes (Sport, Age, Location)</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.8rem', color: 'var(--gr-text2)' }}>
                    <Target size={14} color="var(--gr-green)" />
                    <span>getAthleteProfile (Metrics & Bios)</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.8rem', color: 'var(--gr-text2)' }}>
                    <ShieldCheck size={14} color="var(--gr-green)" />
                    <span>getShortlistStatus (Scout Watchlists)</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.8rem', color: 'var(--gr-text2)' }}>
                    <Zap size={14} color="var(--gr-green)" />
                    <span>Rate Limiting & Cost Estimation Active</span>
                  </div>
                </div>
              </div>

              {activeSources.length > 0 && (
                <div style={{ marginTop: '1rem', borderTop: '1px solid var(--gr-border)', paddingTop: '1rem' }}>
                  <h4 style={{ fontSize: '0.75rem', color: 'var(--gr-text3)', marginBottom: '0.5rem', fontWeight: 700 }}>LATEST RETRIEVED SOURCES:</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    {activeSources.map((src, idx) => (
                      <div key={idx} style={{ fontSize: '0.75rem', color: 'var(--gr-green)', background: 'var(--gr-badge-bg)', padding: '0.4rem 0.6rem', borderRadius: '6px', border: '1px solid var(--gr-badge-border)' }}>
                        {src}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right panel: Chat interface */}
          <div className="os-card" style={{ flex: 2, display: 'flex', flexDirection: 'column', padding: '1.75rem', background: 'var(--gr-card-bg)', border: '1px solid var(--gr-card-border)', borderRadius: '18px', boxShadow: 'var(--gr-shadow-sm)' }}>
            
            {/* Chat Messages Area */}
            <div style={{ flex: 1, overflowY: 'auto', paddingRight: '0.5rem', marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {messages.map(msg => (
                <div key={msg.id} style={{ display: 'flex', justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start' }}>
                  <div style={{
                    display: 'flex',
                    gap: '0.75rem',
                    maxWidth: '85%',
                    flexDirection: msg.sender === 'user' ? 'row-reverse' : 'row'
                  }}>
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: msg.sender === 'user' ? 'var(--gr-badge-bg)' : 'var(--gr-green-dim)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--gr-green)',
                      border: '1px solid var(--gr-badge-border)',
                      flexShrink: 0
                    }}>
                      {msg.sender === 'user' ? <User size={16} /> : <Bot size={16} />}
                    </div>
                    <div>
                      <div style={{
                        background: msg.sender === 'user' ? 'var(--gr-green)' : 'var(--gr-input-bg)',
                        border: `1px solid ${msg.sender === 'user' ? 'transparent' : 'var(--gr-border)'}`,
                        color: msg.sender === 'user' ? '#000000' : 'var(--gr-text)',
                        fontWeight: msg.sender === 'user' ? 600 : 400,
                        padding: '0.85rem 1.25rem',
                        borderRadius: '16px',
                        borderBottomRightRadius: msg.sender === 'user' ? '4px' : '16px',
                        borderBottomLeftRadius: msg.sender === 'user' ? '16px' : '4px',
                        fontSize: '0.88rem',
                        lineHeight: 1.55,
                        whiteSpace: 'pre-line',
                        boxShadow: msg.sender === 'user' ? '0 4px 14px var(--gr-green-dim)' : 'none'
                      }}>
                        {msg.text}

                        {/* Source Transparency Badges */}
                        {msg.sources && msg.sources.length > 0 && (
                          <div style={{ marginTop: '0.75rem', paddingTop: '0.5rem', borderTop: '1px solid var(--gr-border)' }}>
                            <div style={{ fontSize: '0.7rem', color: msg.sender === 'user' ? '#ffffff' : 'var(--gr-text3)', marginBottom: '0.25rem' }}>Grounded on:</div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                              {msg.sources.map((s, i) => (
                                <span key={i} style={{ fontSize: '0.65rem', background: 'var(--gr-badge-bg)', color: 'var(--gr-green)', border: '1px solid var(--gr-badge-border)', padding: '0.15rem 0.5rem', borderRadius: '4px', fontWeight: 600 }}>
                                  {s}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                      <span style={{ fontSize: '0.65rem', color: 'var(--gr-text3)', marginTop: '0.35rem', display: 'block', textAlign: msg.sender === 'user' ? 'right' : 'left' }}>
                        {msg.timestamp.toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--gr-green-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gr-green)' }}>
                    <Bot size={16} />
                  </div>
                  <div style={{ background: 'var(--gr-input-bg)', border: '1px solid var(--gr-border)', padding: '0.75rem 1.25rem', borderRadius: '12px', display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
                    <div className="typing-dot" />
                    <div className="typing-dot" />
                    <div className="typing-dot" />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Quick Action Chips */}
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              {quickPrompts.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(p.text)}
                  style={{
                    background: 'var(--gr-input-bg)',
                    border: '1px solid var(--gr-border)',
                    borderRadius: '20px',
                    padding: '0.4rem 0.9rem',
                    color: 'var(--gr-text2)',
                    fontSize: '0.75rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    fontWeight: 600
                  }}
                  onMouseEnter={e => { e.target.style.borderColor = 'var(--gr-green)'; e.target.style.color = 'var(--gr-green)'; }}
                  onMouseLeave={e => { e.target.style.borderColor = 'var(--gr-border)'; e.target.style.color = 'var(--gr-text2)'; }}
                >
                  ⚡ {p.label}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <input
                type="text"
                placeholder="Ask your AI copilot (e.g. Show me football players from Punjab)..."
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
                style={{
                  flex: 1,
                  background: 'var(--gr-input-bg)',
                  border: '1px solid var(--gr-input-border)',
                  borderRadius: '12px',
                  color: 'var(--gr-input-text)',
                  padding: '0.85rem 1.25rem',
                  outline: 'none',
                  fontSize: '0.88rem'
                }}
              />
              <button
                onClick={() => handleSend()}
                disabled={!inputText.trim() || isTyping}
                style={{
                  background: 'var(--gr-green)',
                  color: '#000000',
                  border: 'none',
                  borderRadius: '12px',
                  width: '48px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: !inputText.trim() || isTyping ? 'not-allowed' : 'pointer',
                  opacity: !inputText.trim() || isTyping ? 0.6 : 1,
                  transition: 'all 0.2s'
                }}
              >
                <Send size={18} />
              </button>
            </div>

          </div>
        </div>
      </div>

      <style>{`
        .typing-dot {
          width: 6px;
          height: 6px;
          background: var(--gr-green);
          border-radius: 50%;
          animation: bounce 0.6s infinite alternate;
        }
        .typing-dot:nth-child(2) { animation-delay: 0.2s; }
        .typing-dot:nth-child(3) { animation-delay: 0.4s; }

        @keyframes bounce {
          from { transform: translateY(0); }
          to { transform: translateY(-4px); }
        }
      `}</style>
    </AthleteLayout>
  );
}
