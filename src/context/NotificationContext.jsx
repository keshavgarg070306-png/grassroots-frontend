import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import { useAuth } from './AuthContext';
import { notificationService } from '../services/api';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [wsStatus, setWsStatus] = useState('DISCONNECTED'); // CONNECTING, CONNECTED, DISCONNECTED
  const stompClientRef = useRef(null);

  // Helper to fetch notifications history from the REST endpoint
  const fetchNotificationsHistory = async () => {
    try {
      const { data } = await notificationService.getNotifications();
      const items = Array.isArray(data) ? data : (data?.content || []);
      setNotifications(prev => {
        // Merge without duplicates
        const existingIds = new Set(prev.map(n => n.id));
        const newNotifs = items.filter(n => !existingIds.has(n.id));
        const merged = [...prev, ...newNotifs];
        // Sort descending by date
        return merged.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      });
    } catch (err) {
      console.error("Failed to retrieve notification logs:", err);
    }
  };

  // Update unread count whenever notifications list changes
  useEffect(() => {
    setUnreadCount(notifications.filter(n => !n.isRead).length);
  }, [notifications]);

  // Establish WebSocket connection when user is authenticated
  useEffect(() => {
    if (!user || !user.token) {
      // Clear states if logged out
      setNotifications([]);
      setWsStatus('DISCONNECTED');
      if (stompClientRef.current) {
        stompClientRef.current.deactivate();
        stompClientRef.current = null;
      }
      return;
    }

    // Fetch initial history
    fetchNotificationsHistory();

    // Configure STOMP Client
    setWsStatus('CONNECTING');
    
    // Compute WebSocket URL
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
    const wsProto = baseUrl.startsWith('https') ? 'wss' : 'ws';
    const cleanHost = baseUrl.replace(/^https?:\/\//, '');
    const brokerURL = `${wsProto}://${cleanHost}/ws/websocket`;

    console.log("Connecting WebSocket to broker:", brokerURL);

    const client = new Client({
      brokerURL,
      connectHeaders: {
        Authorization: `Bearer ${user.token}`
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onConnect: (frame) => {
        console.log("WebSocket connected successfully:", frame);
        setWsStatus('CONNECTED');

        // Subscribe to user notifications topic
        if (user.id) {
          const destination = `/topic/notifications/${user.id}`;
          console.log(`Subscribing to WebSocket topic: ${destination}`);
          client.subscribe(destination, (message) => {
            if (message.body) {
              try {
                const newNotification = JSON.parse(message.body);
                console.log("Real-time notification received:", newNotification);
                
                // Add to the front of the list avoiding duplicate checks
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
      },
      onWebSocketClose: () => {
        console.warn("WebSocket connection terminated.");
        setWsStatus('DISCONNECTED');
      },
      onWebSocketError: (error) => {
        console.error("WebSocket connection failure:", error);
        setWsStatus('DISCONNECTED');
      },
      onStompError: (frame) => {
        console.error("STOMP protocol error:", frame.headers['message']);
        setWsStatus('DISCONNECTED');
      }
    });

    client.activate();
    stompClientRef.current = client;

    // Cleanup on unmount or user change
    return () => {
      if (stompClientRef.current) {
        console.log("Disconnecting STOMP WebSocket client...");
        stompClientRef.current.deactivate();
        stompClientRef.current = null;
      }
    };
  }, [user]);

  // Mark a notification as read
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
    <NotificationContext.Provider value={{ notifications, unreadCount, wsStatus, markAsRead, refreshHistory: fetchNotificationsHistory }}>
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
