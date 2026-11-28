import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, MessageSquare, Shield, User, RefreshCw, 
  CheckCheck, Check, Clock, AlertCircle, ArrowLeft 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AthleteLayout from '../components/AthleteLayout';
import ScoutLayout from '../components/ScoutLayout';
import { messageService } from '../services/api';
import './Messages.css';

export default function Messages() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const conversationParam = searchParams.get('conversationId');

  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // 1. Fetch user's active conversations
  const fetchConversations = async (silent = false) => {
    try {
      if (!silent) setLoadingConversations(true);
      const { data } = await messageService.getConversations();
      setConversations(data || []);

      // If active conversation is not selected yet, or if URL param matches
      if (conversationParam) {
        const found = (data || []).find(c => c.id === Number(conversationParam));
        if (found) {
          setActiveConversation(found);
        }
      } else if (!activeConversation && data && data.length > 0) {
        setActiveConversation(data[0]);
      }
    } catch (err) {
      if (!silent) setError('Failed to load active message channels.');
    } finally {
      if (!silent) setLoadingConversations(false);
    }
  };

  // 2. Fetch messages in active conversation
  const fetchMessages = async (convoId, silent = false) => {
    if (!convoId) return;
    try {
      if (!silent) setLoadingMessages(true);
      const { data } = await messageService.getMessages(convoId, 0, 50);
      setMessages(data.content || []);
      if (!silent) {
        setTimeout(scrollToBottom, 100);
      }
    } catch (err) {
      console.error('Failed to load messages:', err);
    } finally {
      if (!silent) setLoadingMessages(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (activeConversation) {
      setSearchParams({ conversationId: activeConversation.id });
      fetchMessages(activeConversation.id);
    }
  }, [activeConversation]);

  // Periodic polling for real-time messaging updates (every 4 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      fetchConversations(true);
      if (activeConversation) {
        fetchMessages(activeConversation.id, true);
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [activeConversation]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConversation || sending) return;

    const content = newMessage.trim();
    setNewMessage('');
    setSending(true);

    try {
      const { data } = await messageService.sendMessage(activeConversation.id, content);
      setMessages(prev => [...prev, data]);
      setTimeout(scrollToBottom, 50);
      fetchConversations(true);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  const Layout = user?.role === 'SCOUT' ? ScoutLayout : AthleteLayout;

  return (
    <Layout>
      <div className="messages-container">
        {/* --- Left Column: Conversations List --- */}
        <aside className="conversations-sidebar">
          <div className="conversations-header">
            <div className="flex items-center gap-2">
              <MessageSquare size={20} className="text-[#00ff88]" />
              <h2 className="text-lg font-bold text-white tracking-wide uppercase m-0">Messages</h2>
            </div>
            <span className="text-xs text-white/40 font-mono">
              {conversations.length} Active
            </span>
          </div>

          {loadingConversations ? (
            <div className="p-8 text-center text-white/40">
              <RefreshCw size={24} className="spin mx-auto mb-2 text-[#00ff88]" />
              <p className="text-xs">Connecting secure channel...</p>
            </div>
          ) : conversations.length === 0 ? (
            <div className="p-8 text-center text-white/40">
              <Shield size={36} className="mx-auto mb-3 opacity-30 text-[#00ff88]" />
              <p className="text-sm font-medium text-white/70 mb-1">No Active Channels</p>
              <p className="text-xs leading-relaxed">
                Direct messaging unlocks automatically when a connection request between a scout and athlete is accepted.
              </p>
            </div>
          ) : (
            <div className="conversations-list">
              {conversations.map((c) => {
                const isSelected = activeConversation?.id === c.id;
                return (
                  <motion.div
                    key={c.id}
                    className={`conversation-item ${isSelected ? 'selected' : ''}`}
                    onClick={() => setActiveConversation(c)}
                    whileHover={{ x: 2 }}
                    whileTap={{ scale: 0.99 }}
                  >
                    <div className="conversation-avatar">
                      {c.otherUserName?.charAt(0).toUpperCase()}
                    </div>
                    <div className="conversation-info">
                      <div className="conversation-name-row">
                        <span className="conversation-name">{c.otherUserName}</span>
                        {c.lastMessageTime && (
                          <span className="conversation-time">
                            {new Date(c.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                      </div>
                      <div className="conversation-preview-row">
                        <span className="conversation-preview">
                          {c.lastMessage || 'Channel established. Say hello!'}
                        </span>
                        {c.unreadCount > 0 && (
                          <span className="unread-badge">{c.unreadCount}</span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </aside>

        {/* --- Right Column: Active Conversation Chat View --- */}
        <main className="chat-main">
          {activeConversation ? (
            <>
              {/* Chat Header */}
              <div className="chat-header">
                <div className="flex items-center gap-3">
                  <div className="conversation-avatar header-avatar">
                    {activeConversation.otherUserName?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="chat-recipient-name">{activeConversation.otherUserName}</h3>
                    <div className="flex items-center gap-2">
                      <span className="role-pill">{activeConversation.otherUserRole}</span>
                      {activeConversation.otherUserUsername && (
                        <span className="text-xs text-white/40">@{activeConversation.otherUserUsername}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="connection-badge">
                    <CheckCheck size={14} className="text-[#00ff88]" />
                    Verified Connection
                  </span>
                </div>
              </div>

              {/* Chat Messages Flow */}
              <div className="chat-messages-flow">
                {loadingMessages ? (
                  <div className="text-center py-12 text-white/40">
                    <RefreshCw size={24} className="spin mx-auto mb-2 text-[#00ff88]" />
                    <p className="text-xs">Decrypting messages...</p>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center py-16 text-white/40">
                    <MessageSquare size={36} className="mx-auto mb-2 opacity-30 text-[#00ff88]" />
                    <p className="text-sm font-medium text-white/70">Start the Conversation</p>
                    <p className="text-xs mt-1">This direct line is verified between scout and athlete.</p>
                  </div>
                ) : (
                  messages.map((m) => {
                    const isMine = m.senderId === user?.id;
                    return (
                      <div key={m.id} className={`message-bubble-row ${isMine ? 'mine' : 'theirs'}`}>
                        <div className={`message-bubble ${isMine ? 'bubble-mine' : 'bubble-theirs'}`}>
                          <p className="message-content">{m.content}</p>
                          <div className="message-meta">
                            <span className="message-time">
                              {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            {isMine && (
                              m.read ? (
                                <CheckCheck size={12} className="text-[#00ff88]" />
                              ) : (
                                <Check size={12} className="text-white/40" />
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input Bar */}
              <form className="chat-input-form" onSubmit={handleSendMessage}>
                <input
                  type="text"
                  className="chat-input-field"
                  placeholder={`Message ${activeConversation.otherUserName}...`}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  maxLength={2000}
                  disabled={sending}
                />
                <button
                  type="submit"
                  className="chat-send-btn"
                  disabled={!newMessage.trim() || sending}
                >
                  {sending ? <RefreshCw size={18} className="spin" /> : <Send size={18} />}
                </button>
              </form>
            </>
          ) : (
            <div className="no-chat-selected">
              <MessageSquare size={48} className="opacity-20 text-[#00ff88] mb-3" />
              <h3 className="text-lg font-bold text-white/70">Select a Conversation</h3>
              <p className="text-xs text-white/40 max-w-sm mt-1">
                Choose an accepted scout-athlete connection from the left to start direct communication.
              </p>
            </div>
          )}
        </main>
      </div>
    </Layout>
  );
}
