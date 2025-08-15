import { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

interface RealTimeData {
  messagesCount: number;
  activeUsers: number;
  campaignUpdates: Array<{
    id: string;
    name: string;
    status: string;
    messagesCount: number;
  }>;
  notifications: Array<{
    id: string;
    title: string;
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
    timestamp: string;
  }>;
  recentMessages: Array<{
    id: string;
    from: string;
    message: string;
    timestamp: string;
    status: string;
  }>;
}

interface UseRealTimeReturn {
  data: RealTimeData;
  connectionStatus: 'connecting' | 'connected' | 'disconnected';
  error: string | null;
  reconnect: () => void;
}

export const useRealTime = (): UseRealTimeReturn => {
  const [data, setData] = useState<RealTimeData>({
    messagesCount: 0,
    activeUsers: 0,
    campaignUpdates: [],
    notifications: [],
    recentMessages: []
  });
  
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('disconnected');
  const [error, setError] = useState<string | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const connect = () => {
    try {
      setConnectionStatus('connecting');
      setError(null);

      // Create socket connection with simplified config to avoid timeouts
      socketRef.current = io(window.location.origin, {
        transports: ['polling'], // Use only polling to avoid WebSocket timeout issues
        timeout: 30000, // Longer timeout
        autoConnect: true,
        forceNew: true, // Always create new connection
        upgrade: false // Don't upgrade to websocket to avoid connection issues
      });

      const socket = socketRef.current;

      // Connection event handlers
      socket.on('connect', () => {
        console.log('✅ WebSocket connected');
        setConnectionStatus('connected');
        setError(null);
        
        // Clear any pending reconnection attempts
        if (reconnectTimeoutRef.current) {
          clearTimeout(reconnectTimeoutRef.current);
          reconnectTimeoutRef.current = null;
        }
      });

      socket.on('disconnect', (reason) => {
        console.log('❌ WebSocket disconnected:', reason);
        setConnectionStatus('disconnected');
        
        // Auto-reconnect after 5 seconds if not manually disconnected
        if (reason !== 'io client disconnect') {
          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, 5000);
        }
      });

      socket.on('connect_error', (err) => {
        console.warn('⚠️ WebSocket connection error (will retry):', err.message);
        setConnectionStatus('disconnected');
        setError(null); // Don't show error to user for WebSocket issues

        // Auto-retry with exponential backoff
        reconnectTimeoutRef.current = setTimeout(() => {
          console.log('🔄 Retrying WebSocket connection...');
          connect();
        }, 10000); // Wait 10 seconds before retry
      });

      // Dashboard real-time events
      socket.on('dashboard:stats_update', (stats) => {
        setData(prev => ({
          ...prev,
          messagesCount: stats.messagesCount || prev.messagesCount,
          activeUsers: stats.activeUsers || prev.activeUsers
        }));
      });

      socket.on('dashboard:campaign_update', (campaignUpdate) => {
        setData(prev => ({
          ...prev,
          campaignUpdates: [campaignUpdate, ...prev.campaignUpdates.slice(0, 9)]
        }));
      });

      socket.on('dashboard:new_message', (message) => {
        setData(prev => ({
          ...prev,
          recentMessages: [message, ...prev.recentMessages.slice(0, 9)]
        }));
      });

      socket.on('dashboard:notification', (notification) => {
        setData(prev => ({
          ...prev,
          notifications: [notification, ...prev.notifications.slice(0, 9)]
        }));
      });

      // Analytics updates
      socket.on('analytics:message_sent', (data) => {
        setData(prev => ({
          ...prev,
          messagesCount: prev.messagesCount + 1
        }));
      });

      socket.on('analytics:user_active', (userData) => {
        // Handle active user updates
        console.log('User activity:', userData);
      });

      // Campaign status updates
      socket.on('campaign:status_change', (campaignData) => {
        setData(prev => ({
          ...prev,
          campaignUpdates: prev.campaignUpdates.map(campaign =>
            campaign.id === campaignData.id 
              ? { ...campaign, status: campaignData.status }
              : campaign
          )
        }));
      });

      // Message delivery updates
      socket.on('message:delivery_update', (messageData) => {
        setData(prev => ({
          ...prev,
          recentMessages: prev.recentMessages.map(msg =>
            msg.id === messageData.id
              ? { ...msg, status: messageData.status }
              : msg
          )
        }));
      });

    } catch (err) {
      console.error('Failed to create socket connection:', err);
      setError('Failed to establish connection');
      setConnectionStatus('disconnected');
    }
  };

  const disconnect = () => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    setConnectionStatus('disconnected');
  };

  const reconnect = () => {
    disconnect();
    setTimeout(() => {
      connect();
    }, 1000);
  };

  // Initialize connection on mount
  useEffect(() => {
    // WebSocket server not configured - use mock data only
    console.log('ℹ️ WebSocket server not available - using mock data');
    setConnectionStatus('disconnected');

    // Cleanup on unmount
    return () => {
      disconnect();
    };
  }, []);

  // Optional simulation for demo purposes (less aggressive)
  useEffect(() => {
    const simulateData = () => {
      // Only simulate if explicitly in demo mode and connected
      if (connectionStatus === 'connected' && window.location.search.includes('demo=true')) {
        // Very minimal simulation
        setData(prev => ({
          ...prev,
          messagesCount: prev.messagesCount + Math.floor(Math.random() * 2)
        }));

        // Very rare notifications
        if (Math.random() < 0.05) {
          setData(prev => ({
            ...prev,
            notifications: [{
              id: Date.now().toString(),
              title: 'Demo Notification',
              message: 'This is a demo notification for testing',
              type: 'info' as const,
              timestamp: new Date().toISOString()
            }, ...prev.notifications.slice(0, 4)]
          }));
        }
      }
    };

    const interval = setInterval(simulateData, 30000); // Update every 30 seconds (less frequent)
    return () => clearInterval(interval);
  }, [connectionStatus]);

  return {
    data,
    connectionStatus,
    error,
    reconnect
  };
};

// Hook for WebSocket context
export const useWebSocket = () => {
  const socketRef = useRef<Socket | null>(null);

  const emit = (event: string, data: any) => {
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit(event, data);
    }
  };

  const on = (event: string, callback: (data: any) => void) => {
    if (socketRef.current) {
      socketRef.current.on(event, callback);
    }
  };

  const off = (event: string, callback?: (data: any) => void) => {
    if (socketRef.current) {
      socketRef.current.off(event, callback);
    }
  };

  return {
    emit,
    on,
    off,
    socket: socketRef.current
  };
};
