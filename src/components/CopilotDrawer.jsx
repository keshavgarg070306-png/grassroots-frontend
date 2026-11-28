import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Send, Sparkles, Database, 
  ExternalLink, User, Shield, Activity, Zap, AlertCircle
} from 'lucide-react';
import { copilotService } from '../services/api';

export default function CopilotDrawer({ isOpen, onClose }) {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Welcome to Grassroots AI Scouting Copilot. I am connected directly to the real-time radar database. Ask me about athletes, specific positions, verified metrics, or regional pipelines.',
      sources: []
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const samplePrompts = [
    "Show me top football players in the database",
    "Tell me about Ranjit Bajaj performance metrics",
    "Find basketball prospects in Maharashtra",
    "Check my current shortlist status"
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleSend = async (queryText) => {
    const text = queryText || input;
    if (!text.trim() || loading) return;

    const userMessage = { id: Date.now().toString(), role: 'user', content: text };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      // Build conversation history format for Spring Boot Copilot
      const conversationHistory = messages
        .filter(m => m.id !== 'welcome')
        .map(m => ({
          role: m.role === 'user' ? 'USER' : 'ASSISTANT',
          content: m.content
        }));

      const { data } = await copilotService.query(text, conversationHistory);

      const aiReply = data.answer || data.error || "No response generated from database.";
      const rawSources = data.sources || [];
      
      const structuredSources = rawSources.map((s, idx) => {
        if (typeof s === 'string') {
          const parts = s.split('→');
          return {
            title: parts[0]?.trim() || 'Verified Database Record',
            detail: parts[1]?.trim() || s
          };
        }
        return s;
      });

      setMessages(prev => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: aiReply,
          sources: structuredSources
        }
      ]);
    } catch (err) {
      console.error("AI Copilot request failed:", err);
      const errMsg = err.response?.data?.error || err.message || "Failed to establish link with AI Copilot service.";
      setMessages(prev => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: `⚠️ System Exception: ${errMsg}`,
          sources: []
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <AnimatePresence>
      <div style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        display: 'flex',
        justifyContent: 'flex-end',
        background: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)'
      }}>
        {/* Backdrop click */}
        <div 
          onClick={onClose} 
          style={{ position: 'absolute', inset: 0, cursor: 'pointer' }} 
        />

        {/* Drawer Panel */}
        <motion.div
          initial={{ x: '100%', opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: '480px',
            height: '100vh',
            background: 'var(--gr-bg2)',
            borderLeft: '1px solid var(--gr-border)',
            boxShadow: 'var(--gr-shadow)',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 100000,
            color: 'var(--gr-text)',
            transition: 'background 0.4s ease, color 0.3s ease, border-color 0.3s ease'
          }}
        >
          {/* Header */}
          <div style={{
            padding: '1.5rem',
            borderBottom: '1px solid var(--gr-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--gr-topbar-bg)',
            transition: 'background 0.4s ease, border-color 0.3s ease'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                background: 'var(--gr-badge-bg)',
                border: '1px solid var(--gr-badge-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--gr-green)',
                transition: 'all 0.3s ease'
              }}>
                <Sparkles size={20} />
              </div>
              <div>
                <h3 style={{
                  margin: 0,
                  fontFamily: 'Rajdhani',
                  fontWeight: 800,
                  fontSize: '1.2rem',
                  color: 'var(--gr-text)',
                  letterSpacing: '1px',
                  textTransform: 'uppercase'
                }}>
                  AI SCOUT COPILOT
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.2rem' }}>
                  <span style={{ 
                    width: '6px', 
                    height: '6px', 
                    borderRadius: '50%', 
                    background: 'var(--gr-green)', 
                    boxShadow: '0 0 8px var(--gr-green)' 
                  }} />
                  <span style={{ fontSize: '0.7rem', color: 'var(--gr-text3)', fontFamily: 'Space Grotesk', textTransform: 'uppercase', fontWeight: 600 }}>
                    REAL DATABASE LINK ACTIVE
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={onClose}
              style={{
                background: 'var(--gr-input-bg)',
                border: '1px solid var(--gr-border)',
                color: 'var(--gr-text2)',
                width: '34px',
                height: '34px',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages Feed */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem'
          }}>
            {messages.map((msg) => (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start'
                }}
              >
                <div style={{
                  maxWidth: '88%',
                  padding: '1rem 1.25rem',
                  borderRadius: '16px',
                  borderBottomRightRadius: msg.role === 'user' ? '4px' : '16px',
                  borderBottomLeftRadius: msg.role === 'assistant' ? '4px' : '16px',
                  background: msg.role === 'user' ? 'var(--gr-green)' : 'var(--gr-card-bg)',
                  color: msg.role === 'user' ? '#000000' : 'var(--gr-text)',
                  fontWeight: msg.role === 'user' ? 600 : 400,
                  fontSize: '0.9rem',
                  lineHeight: 1.55,
                  border: msg.role === 'user' ? 'none' : '1px solid var(--gr-border)',
                  boxShadow: msg.role === 'user' ? '0 4px 16px var(--gr-green-dim)' : 'var(--gr-shadow-sm)',
                  whiteSpace: 'pre-wrap'
                }}>
                  {msg.content}
                </div>

                {/* AI Source Attribution */}
                {msg.sources && msg.sources.length > 0 && (
                  <div style={{
                    marginTop: '0.75rem',
                    maxWidth: '92%',
                    background: 'var(--gr-bg)',
                    border: '1px solid var(--gr-border)',
                    borderRadius: '12px',
                    padding: '0.85rem'
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      fontSize: '0.7rem',
                      color: 'var(--gr-green)',
                      fontFamily: 'Space Grotesk',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      marginBottom: '0.5rem'
                    }}>
                      <Database size={12} />
                      <span>Based on Verified Records ({msg.sources.length}):</span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      {msg.sources.map((src, idx) => (
                        <div
                          key={idx}
                          style={{
                            background: 'var(--gr-card-bg)',
                            border: '1px solid var(--gr-border)',
                            borderRadius: '8px',
                            padding: '0.5rem 0.75rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '0.5rem'
                          }}
                        >
                          <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--gr-text)' }}>{src.title}</div>
                            <div style={{ fontSize: '0.68rem', color: 'var(--gr-text3)' }}>{src.detail}</div>
                          </div>
                          <span style={{
                            fontSize: '0.65rem',
                            color: 'var(--gr-green)',
                            fontFamily: 'Space Grotesk',
                            background: 'var(--gr-badge-bg)',
                            border: '1px solid var(--gr-badge-border)',
                            padding: '0.15rem 0.4rem',
                            borderRadius: '4px',
                            fontWeight: 700
                          }}>
                            VERIFIED
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: 'var(--gr-text2)',
                fontSize: '0.75rem',
                fontFamily: 'Space Grotesk',
                padding: '0.75rem 1rem',
                background: 'var(--gr-card-bg)',
                border: '1px solid var(--gr-border)',
                borderRadius: '12px',
                width: 'fit-content'
              }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--gr-green)', animation: 'pulse 1.5s infinite' }} />
                <span>Querying live database & computing metrics...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts */}
          <div style={{
            padding: '0.85rem 1.5rem',
            borderTop: '1px solid var(--gr-border)',
            background: 'var(--gr-bg)'
          }}>
            <div style={{ fontSize: '0.65rem', color: 'var(--gr-text3)', fontFamily: 'Space Grotesk', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.5rem' }}>
              Suggested Queries:
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              {samplePrompts.map((prompt, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  style={{
                    textAlign: 'left',
                    background: 'var(--gr-card-bg)',
                    border: '1px solid var(--gr-border)',
                    borderRadius: '8px',
                    padding: '0.4rem 0.75rem',
                    color: 'var(--gr-text2)',
                    fontSize: '0.75rem',
                    cursor: 'pointer',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.2s'
                  }}
                >
                  ⚡ {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Input Footer */}
          <div style={{
            padding: '1.25rem 1.5rem',
            borderTop: '1px solid var(--gr-border)',
            background: 'var(--gr-topbar-bg)'
          }}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              style={{ display: 'flex', gap: '0.6rem' }}
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Copilot to scout athletes..."
                style={{
                  flex: 1,
                  background: 'var(--gr-input-bg)',
                  border: '1px solid var(--gr-input-border)',
                  borderRadius: '12px',
                  padding: '0.75rem 1rem',
                  color: 'var(--gr-input-text)',
                  fontSize: '0.85rem',
                  outline: 'none'
                }}
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                style={{
                  background: input.trim() && !loading ? 'var(--gr-green)' : 'var(--gr-input-bg)',
                  color: input.trim() && !loading ? '#000000' : 'var(--gr-text3)',
                  border: '1px solid var(--gr-border)',
                  borderRadius: '12px',
                  padding: '0 1.25rem',
                  fontFamily: 'Rajdhani',
                  fontWeight: 800,
                  fontSize: '0.9rem',
                  cursor: input.trim() && !loading ? 'pointer' : 'not-allowed',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  transition: 'all 0.2s'
                }}
              >
                <Send size={15} />
                <span>ASK</span>
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
}
