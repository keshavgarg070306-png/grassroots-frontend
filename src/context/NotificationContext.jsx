import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { Client } from '@stomp/stompjs';
import { useAuth } from './AuthContext';
import { notificationService } from '../services/api';

const NotificationContext = createContext(null);

const normalizeNotification = (n) => ({
  ...n,
  isRead: Boolean(n?.isRead ?? n?.read),
  link: n?.link || (typeof n?.type === 'string' && n.type.startsWith('/') ? n.type : null),
});

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [wsStatus, setWsStatus] = useState('DISCONNECTED'); // CONNECTING, CONNECTED, DISCONNECTED
  const stompClientRef = useRef(null);
  const listenersRef = useRef(new Map()); // destination -> Set<callback>
  const activeSubsRef = useRef(new Map()); // destination -> StompSubscription

  const fetchNotificationsHistory = async () => {
    try {
      const { data } = await notificationService.getNotifications();
      const rawItems = Array.isArray(data) ? data : (data?.content || []);
      const items = rawItems.map(normalizeNotification);
      setNotifications(prev => {
        const existingIds = new Set(prev.map(n => n.id));
        const newNotifs = items.filter(n => !existingIds.has(n.id));
        const merged = [...prev, ...newNotifs];
        return merged.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      });
    } catch (err) {
      console.error("Failed to retrieve notification logs:", err);
    }
  };

  useEffect(() => {
    setUnreadCount(notifications.filter(n => !n.isRead).length);
  }, [notifications]);

  const ensureSubscription = useCallback((client, destination) => {
    if (!client || !client.connected || activeSubsRef.current.has(destination)) return;
    const sub = client.subscribe(destination, (message) => {
      if (!message.body) return;
      try {
        const parsed = JSON.parse(message.body);
        const callbacks = listenersRef.current.get(destination);
        if (callbacks) {
          callbacks.forEach(cb => {
            try { cb(parsed); } catch (e) { console.error("Topic listener error:", e); }
          });
        }
      } catch (e) {
        console.error("Error parsing STOMP payload:", e);
      }
    });
    activeSubsRef.current.set(destination, sub);
  }, []);

  /** Subscribe to any STOMP topic reusing the authenticated session socket */
  const subscribeTopic = useCallback((destination, callback) => {
    if (!destination || typeof callback !== 'function') return () => {};
    if (!listenersRef.current.has(destination)) {
      listenersRef.current.set(destination, new Set());
    }
    listenersRef.current.get(destination).add(callback);

    const client = stompClientRef.current;
    if (client && client.connected) {
      ensureSubscription(client, destination);
    }

    return () => {
      const set = listenersRef.current.get(destination);
      if (set) {
        set.delete(callback);
        if (set.size === 0) {
          listenersRef.current.delete(destination);
          const sub = activeSubsRef.current.get(destination);
          if (sub) {
            try {
              sub.unsubscribe();
            } catch (err) {
              console.debug("STOMP unsubscribe skipped:", err);
            }
            activeSubsRef.current.delete(destination);
          }
        }
      }
    };
  }, [ensureSubscription]);

  useEffect(() => {
    if (!user || !user.token) {
      setNotifications([]);
      setWsStatus('DISCONNECTED');
      activeSubsRef.current.clear();
      if (stompClientRef.current) {
        stompClientRef.current.deactivate();
        stompClientRef.current = null;
      }
      return;
    }

    fetchNotificationsHistory();
    setWsStatus('CONNECTING');

    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
    const wsProto = baseUrl.startsWith('https') ? 'wss' : 'ws';
    const cleanHost = baseUrl.replace(/^https?:\/\//, '');
    const brokerURL = `${wsProto}://${cleanHost}/ws/websocket`;

    const client = new Client({
      brokerURL,
      connectHeaders: {
        Authorization: `Bearer ${user.token}`
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onConnect: () => {
        setWsStatus('CONNECTED');
        activeSubsRef.current.clear();

        if (user.id) {
          const destination = `/topic/notifications/${user.id}`;
          client.subscribe(destination, (message) => {
            if (message.body) {
              try {
                const newNotification = normalizeNotification(JSON.parse(message.body));
                setNotifications(prev => {
                  if (prev.some(n => n.id === newNotification.id)) return prev;
                  return [newNotification, ...prev].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                });
              } catch (e) {
                console.error("Error parsing incoming message payload:", e);
              }
            }
          });
        }

        // Attach any registered dynamic topic listeners (e.g. direct message threads)
        listenersRef.current.forEach((_, dest) => ensureSubscription(client, dest));
      },
      onWebSocketClose: () => setWsStatus('DISCONNECTED'),
      onWebSocketError: () => setWsStatus('DISCONNECTED'),
      onStompError: () => setWsStatus('DISCONNECTED'),
    });

    client.activate();
    stompClientRef.current = client;

    return () => {
      activeSubsRef.current.clear();
      if (stompClientRef.current) {
        stompClientRef.current.deactivate();
        stompClientRef.current = null;
      }
    };
  }, [user, ensureSubscription]);

  const markAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(prev =>
        prev.map(n => n.id === id ? { ...n, isRead: true } : n)
      );
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        wsStatus,
        markAsRead,
        refreshHistory: fetchNotificationsHistory,
        subscribeTopic
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used inside <NotificationProvider>');
  }
  return context;
}

export default NotificationContext;
