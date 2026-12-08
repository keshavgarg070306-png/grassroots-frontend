import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Send, MessageSquare, Search, RefreshCw,
  CheckCheck, Check, AlertCircle, ArrowLeft,
  ShieldCheck, UserPlus, Users
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import AthleteLayout from '../components/AthleteLayout';
import ScoutLayout from '../components/ScoutLayout';
import { messageService } from '../services/api';
import './Messages.css';

function formatRelativeTime(dateInput) {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return 'now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h`;
  const diffDays = Math.floor(diffSec / 86400);
  if (diffDays === 1) return '1d';
  if (diffDays < 7) return `${diffDays}d`;
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function formatDayLabel(dateInput) {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
}

function AvatarBadge({ name, photoUrl, size = 48 }) {
  const [imgFailed, setImgFailed] = useState(false);
  const initial = (name || 'U').trim().charAt(0).toUpperCase();

  return (
    <div
      className="dm-avatar-circle"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.42) }}
    >
      {photoUrl && !imgFailed ? (
        <img
          src={photoUrl}
          alt={name || 'User'}
          className="dm-avatar-img"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <span>{initial}</span>
      )}
    </div>
  );
}

export default function Messages() {
  const { user } = useAuth();
  const { subscribeTopic, wsStatus } = useNotifications();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const conversationParam = searchParams.get('conversationId');

  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [inboxFilter, setInboxFilter] = useState('all'); // 'all' | 'unread'
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  const messagesEndRef = useRef(null);
  const isScout = user?.role?.toUpperCase() === 'SCOUT';
  const Layout = isScout ? ScoutLayout : AthleteLayout;

  const scrollToBottom = (behavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  // 1. Fetch accepted conversations from backend
  const fetchConversations = async (silent = false) => {
    try {
      if (!silent) {
        setLoadingConversations(true);
        setError(null);
      }
      const { data } = await messageService.getConversations();
      const list = Array.isArray(data) ? data : [];
      setConversations(list);

      if (conversationParam) {
        const targetId = Number(conversationParam);
        const found = list.find(c => c.id === targetId);
        if (found) {
          setActiveConversation(found);
        }
      }
    } catch (err) {
      if (!silent) {
        setError(err.response?.data?.message || 'Unable to load your conversations. Please retry.');
      }
    } finally {
      if (!silent) setLoadingConversations(false);
    }
  };

  // 2. Fetch messages for the active conversation
  const fetchMessages = async (convoId, silent = false) => {
    if (!convoId) return;
    try {
      if (!silent) setLoadingMessages(true);
      const { data } = await messageService.getMessages(convoId, 0, 100);
      const content = data?.content || [];
      setMessages(content);
      // Opening messages marks incoming ones read in DB; update sidebar unread count locally
      setConversations(prev =>
        prev.map(c => c.id === convoId ? { ...c, unreadCount: 0 } : c)
      );
      if (!silent) {
        setTimeout(() => scrollToBottom('auto'), 60);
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

  // Sync URL query param selection
  useEffect(() => {
    if (conversationParam && conversations.length > 0) {
      const targetId = Number(conversationParam);
      if (!activeConversation || activeConversation.id !== targetId) {
        const found = conversations.find(c => c.id === targetId);
        if (found) setActiveConversation(found);
      }
    }
  }, [conversationParam, conversations]);

  useEffect(() => {
    if (activeConversation?.id) {
      setSearchParams({ conversationId: String(activeConversation.id) }, { replace: true });
      fetchMessages(activeConversation.id);
    }
  }, [activeConversation?.id]);

  // 3. Real-time WebSocket subscription: User inbox updates (new messages or newly accepted connections)
  useEffect(() => {
    if (!user?.id) return;
    return subscribeTopic(`/topic/user-messages/${user.id}`, (updatedConvo) => {
      if (!updatedConvo?.id) return;
      setConversations(prev => {
        const others = prev.filter(c => c.id !== updatedConvo.id);
        // If user currently has this thread open, keep unreadCount at 0
        const normalized = activeConversation?.id === updatedConvo.id
          ? { ...updatedConvo, unreadCount: 0 }
          : updatedConvo;
        return [normalized, ...others];
      });
    });
  }, [user?.id, activeConversation?.id, subscribeTopic]);

  // 4. Real-time WebSocket subscription: Active conversation message stream + read receipts
  useEffect(() => {
    if (!activeConversation?.id) return;

    const unsubMessages = subscribeTopic(`/topic/conversations/${activeConversation.id}`, (incomingMsg) => {
      if (!incomingMsg?.id) return;
      setMessages(prev => {
        if (prev.some(m => m.id === incomingMsg.id)) return prev;
        return [...prev, incomingMsg];
      });
      setTimeout(() => scrollToBottom('smooth'), 40);

      // If received from the other party while thread is open, mark as read immediately
      if (incomingMsg.senderId !== user?.id) {
        messageService.markAsRead(activeConversation.id).catch(() => {});
        setConversations(prev =>
          prev.map(c => c.id === activeConversation.id ? { ...c, unreadCount: 0 } : c)
        );
      }
    });

    const unsubRead = subscribeTopic(`/topic/conversations/${activeConversation.id}/read`, (receipt) => {
      if (receipt?.readerId && receipt.readerId !== user?.id) {
        setMessages(prev =>
          prev.map(m => m.senderId === user?.id ? { ...m, read: true, isRead: true } : m)
        );
      }
    });

    return () => {
      unsubMessages();
      unsubRead();
    };
  }, [activeConversation?.id, user?.id, subscribeTopic]);

  // Fallback silent sync every 10s in case WS reconnects
  useEffect(() => {
    const interval = setInterval(() => {
      fetchConversations(true);
      if (activeConversation?.id) {
        fetchMessages(activeConversation.id, true);
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [activeConversation?.id]);

  const handleSelectConversation = (convo) => {
    setActiveConversation(convo);
    setConversations(prev =>
      prev.map(c => c.id === convo.id ? { ...c, unreadCount: 0 } : c)
    );
  };

  const handleBackToInbox = () => {
    setActiveConversation(null);
    setSearchParams({}, { replace: true });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const content = newMessage.trim();
    if (!content || !activeConversation || sending) return;

    setNewMessage('');
    setSending(true);

    try {
      const { data } = await messageService.sendMessage(activeConversation.id, content);
      setMessages(prev => (prev.some(m => m.id === data.id) ? prev : [...prev, data]));
      setConversations(prev => {
        const updated = {
          ...activeConversation,
          lastMessage: data.content,
          lastMessageTime: data.createdAt,
          unreadCount: 0,
        };
        return [updated, ...prev.filter(c => c.id !== activeConversation.id)];
      });
      setTimeout(() => scrollToBottom('smooth'), 40);
    } catch (err) {
      setNewMessage(content);
      alert(err.response?.data?.message || 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  const filteredConversations = useMemo(() => {
    return conversations.filter(c => {
      if (inboxFilter === 'unread' && !(c.unreadCount > 0)) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        c.otherUserName?.toLowerCase().includes(q) ||
        c.otherUserUsername?.toLowerCase().includes(q) ||
        c.otherUserSubtitle?.toLowerCase().includes(q) ||
        c.lastMessage?.toLowerCase().includes(q)
      );
    });
  }, [conversations, searchQuery, inboxFilter]);

  const totalUnread = useMemo(
    () => conversations.reduce((sum, c) => sum + (Number(c.unreadCount) || 0), 0),
    [conversations]
  );

  const isMessageMine = (msg) => {
    if (user?.id && msg.senderId != null) return msg.senderId === user.id;
    if (user?.username && msg.senderUsername) return msg.senderUsername === user.username;
    return false;
  };

  // Last outgoing message id to show Instagram-style "Seen" label cleanly
  const lastMineMessageId = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (isMessageMine(messages[i])) return messages[i].id;
    }
    return null;
  }, [messages, user?.id, user?.username]);

  return (
    <Layout>
      <div className={`dm-shell ${activeConversation ? 'has-active-thread' : ''}`}>
        {/* ========================================================
            LEFT INBOX SIDEBAR (Instagram DM Inbox)
           ======================================================== */}
        <aside className="dm-inbox-pane" aria-label="Direct Messages Inbox">
          <div className="dm-inbox-header">
            <div className="dm-inbox-title-row">
              <div>
                <div className="dm-user-handle-row">
                  <span className="dm-my-handle">@{user?.username || 'radar'}</span>
                  <span
                    className={`dm-live-dot ${wsStatus === 'CONNECTED' ? 'online' : ''}`}
                    title={`Live channel: ${wsStatus}`}
                  />
                </div>
                <h2 className="dm-inbox-title">Messages</h2>
              </div>

              <button
                type="button"
                className="dm-icon-btn"
                onClick={() => navigate(isScout ? '/scout/dashboard' : '/athlete/scout-network')}
                title={isScout ? 'Discover athletes to connect' : 'View scout connection requests'}
                aria-label="New connection"
              >
                {isScout ? <UserPlus size={18} /> : <Users size={18} />}
              </button>
            </div>

            {/* Search Input */}
            <div className="dm-search-box">
              <Search size={15} className="dm-search-icon" />
              <input
                type="text"
                className="dm-search-input"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Inbox Filter Tabs */}
            <div className="dm-filter-pills">
              <button
                type="button"
                className={`dm-filter-pill ${inboxFilter === 'all' ? 'active' : ''}`}
                onClick={() => setInboxFilter('all')}
              >
                Primary ({conversations.length})
              </button>
              <button
                type="button"
                className={`dm-filter-pill ${inboxFilter === 'unread' ? 'active' : ''}`}
                onClick={() => setInboxFilter('unread')}
              >
                Unread ({totalUnread})
              </button>
            </div>
          </div>

          <div className="dm-convo-scroll">
            {loadingConversations ? (
              <div className="dm-state-box">
                <RefreshCw size={24} className="spin dm-accent-icon" />
                <p>Loading messages...</p>
              </div>
            ) : error ? (
              <div className="dm-state-box error">
                <AlertCircle size={26} />
                <p>{error}</p>
                <button type="button" className="dm-cta-btn" onClick={() => fetchConversations()}>
                  Retry
                </button>
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="dm-state-box">
                <MessageSquare size={34} className="dm-muted-icon" />
                <h4>{conversations.length === 0 ? 'No Connected Chats Yet' : 'No Matching Threads'}</h4>
                <p>
                  {conversations.length === 0
                    ? isScout
                      ? 'Send a connection request to an athlete from Discover or their Profile. Once accepted, your chat appears here.'
                      : 'Accept a scout connection request in Scout Network to unlock direct messaging.'
                    : 'Try another name or clear your unread filter.'}
                </p>
                {conversations.length === 0 && (
                  <button
                    type="button"
                    className="dm-cta-btn"
                    onClick={() => navigate(isScout ? '/scout/dashboard' : '/athlete/scout-network')}
                  >
                    {isScout ? 'Discover Athletes' : 'Open Scout Network'}
                  </button>
                )}
              </div>
            ) : (
              filteredConversations.map((convo) => {
                const isSelected = activeConversation?.id === convo.id;
                const hasUnread = Number(convo.unreadCount) > 0;
                return (
                  <button
                    key={convo.id}
                    type="button"
                    className={`dm-convo-row ${isSelected ? 'selected' : ''} ${hasUnread ? 'unread' : ''}`}
                    onClick={() => handleSelectConversation(convo)}
                  >
                    <AvatarBadge
                      name={convo.otherUserName}
                      photoUrl={convo.otherUserPhoto}
                      size={48}
                    />

                    <div className="dm-convo-meta">
                      <div className="dm-convo-top">
                        <span className="dm-convo-name">{convo.otherUserName}</span>
                        <span className="dm-convo-time">
                          {formatRelativeTime(convo.lastMessageTime || convo.updatedAt)}
                        </span>
                      </div>

                      <div className="dm-convo-bottom">
                        <span className="dm-convo-preview">
                          {convo.lastMessage || convo.otherUserSubtitle || 'Connected • Say hello'}
                        </span>
                        {hasUnread && (
                          <span className="dm-unread-badge">{convo.unreadCount}</span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* ========================================================
            RIGHT ACTIVE THREAD PANE (Instagram DM Conversation)
           ======================================================== */}
        <main className="dm-thread-pane" aria-label="Conversation Thread">
          {activeConversation ? (
            <>
              {/* Thread Header */}
              <header className="dm-thread-header">
                <div className="dm-thread-partner">
                  <button
                    type="button"
                    className="dm-mobile-back-btn"
                    onClick={handleBackToInbox}
                    aria-label="Back to messages list"
                  >
                    <ArrowLeft size={20} />
                  </button>

                  <AvatarBadge
                    name={activeConversation.otherUserName}
                    photoUrl={activeConversation.otherUserPhoto}
                    size={40}
                  />

                  <div className="dm-partner-text">
                    <div className="dm-partner-name-line">
                      <h3 className="dm-partner-name">{activeConversation.otherUserName}</h3>
                      <span className="dm-role-chip">{activeConversation.otherUserRole}</span>
                    </div>
                    <span className="dm-partner-sub">
                      {activeConversation.otherUserUsername ? `@${activeConversation.otherUserUsername}` : ''}
                      {activeConversation.otherUserSubtitle ? ` • ${activeConversation.otherUserSubtitle}` : ''}
                    </span>
                  </div>
                </div>

                <div className="dm-verified-pill">
                  <ShieldCheck size={14} />
                  <span>Connected</span>
                </div>
              </header>

              {/* Messages Stream */}
              <div className="dm-messages-scroll">
                {loadingMessages ? (
                  <div className="dm-state-box">
                    <RefreshCw size={24} className="spin dm-accent-icon" />
                    <p>Loading conversation...</p>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="dm-thread-intro">
                    <AvatarBadge
                      name={activeConversation.otherUserName}
                      photoUrl={activeConversation.otherUserPhoto}
                      size={72}
                    />
                    <h4>{activeConversation.otherUserName}</h4>
                    <p>
                      {activeConversation.otherUserRole} • @{activeConversation.otherUserUsername || 'member'}
                    </p>
                    <span className="dm-intro-note">
                      Connection accepted! Send your first message below.
                    </span>
                  </div>
                ) : (
                  messages.map((msg, idx) => {
                    const prev = messages[idx - 1];
                    const next = messages[idx + 1];
                    const isMine = isMessageMine(msg);
                    const sameAsPrev = prev && prev.senderId === msg.senderId;
                    const sameAsNext = next && next.senderId === msg.senderId;
                    const showDayHeader =
                      !prev ||
                      new Date(prev.createdAt).toDateString() !== new Date(msg.createdAt).toDateString();

                    const isSeen = Boolean(msg.read ?? msg.isRead);
                    const isLastMine = msg.id === lastMineMessageId;

                    return (
                      <React.Fragment key={msg.id}>
                        {showDayHeader && (
                          <div className="dm-day-divider">
                            <span>{formatDayLabel(msg.createdAt)}</span>
                          </div>
                        )}

                        <div
                          className={`dm-msg-row ${isMine ? 'mine' : 'theirs'} ${
                            sameAsPrev ? 'grouped-prev' : ''
                          } ${sameAsNext ? 'grouped-next' : ''}`}
                        >
                          {!isMine && (
                            <div className="dm-msg-avatar-slot">
                              {!sameAsNext && (
                                <AvatarBadge
                                  name={activeConversation.otherUserName}
                                  photoUrl={activeConversation.otherUserPhoto}
                                  size={28}
                                />
                              )}
                            </div>
                          )}

                          <div className="dm-bubble-col">
                            <div
                              className={`dm-bubble ${isMine ? 'bubble-mine' : 'bubble-theirs'}`}
                              title={new Date(msg.createdAt).toLocaleString()}
                            >
                              <p className="dm-bubble-text">{msg.content}</p>
                            </div>

                            {(!sameAsNext || isLastMine) && (
                              <div className={`dm-msg-footer ${isMine ? 'mine' : 'theirs'}`}>
                                <span>
                                  {new Date(msg.createdAt).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </span>
                                {isMine && isLastMine && (
                                  <span className={`dm-seen-indicator ${isSeen ? 'seen' : ''}`}>
                                    {isSeen ? (
                                      <>
                                        <CheckCheck size={12} /> Seen
                                      </>
                                    ) : (
                                      <>
                                        <Check size={12} /> Sent
                                      </>
                                    )}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </React.Fragment>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Composer Bar */}
              <form className="dm-composer-bar" onSubmit={handleSendMessage}>
                <div className="dm-composer-pill">
                  <input
                    type="text"
                    className="dm-composer-input"
                    placeholder={`Message ${activeConversation.otherUserName}...`}
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    maxLength={2000}
                    disabled={sending}
                  />
                  <button
                    type="submit"
                    className="dm-composer-send"
                    disabled={!newMessage.trim() || sending}
                    aria-label="Send message"
                  >
                    {sending ? <RefreshCw size={16} className="spin" /> : <Send size={16} />}
                    <span>Send</span>
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="dm-empty-thread">
              <div className="dm-empty-ring">
                <MessageSquare size={36} />
              </div>
              <h3>Your Direct Messages</h3>
              <p>
                {conversations.length > 0
                  ? 'Select a connected scout or athlete on the left to start chatting.'
                  : isScout
                  ? 'Connect with an athlete first. Once they accept your request, their chat appears right here.'
                  : 'Accept a scout connection request to start direct recruitment conversations.'}
              </p>
              {conversations.length === 0 && (
                <button
                  type="button"
                  className="dm-cta-btn"
                  onClick={() => navigate(isScout ? '/scout/dashboard' : '/athlete/scout-network')}
                >
                  {isScout ? 'Find Athletes to Connect' : 'Review Scout Requests'}
                </button>
              )}
            </div>
          )}
        </main>
      </div>
    </Layout>
  );
}
