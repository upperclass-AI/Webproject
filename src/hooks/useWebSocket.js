// hooks/useWebSocket.js - Fixed version
import { useState, useEffect, useCallback, useRef } from 'react';

export function useWebSocket(userId) {
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState(null);
  const [error, setError] = useState(null);
  const [connectionState, setConnectionState] = useState('disconnected');
  
  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const reconnectAttemptsRef = useRef(0);
  const maxReconnectAttempts = 5;

  const connect = useCallback((userId) => {
    if (!userId) {
      console.warn('No user ID provided for WebSocket');
      return;
    }

    // Clean up existing connection
    if (wsRef.current) {
      wsRef.current.close(1000, 'Reconnecting');
      wsRef.current = null;
    }

    // Clear any pending reconnection
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    // Get JWT token
    const token = localStorage.getItem('access_token');
    if (!token) {
      console.error('No authentication token found');
      setError('Authentication required');
      return;
    }

    // Build WebSocket URL - Use the Django pattern you provided
    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const baseUrl = import.meta.env.VITE_WS_URL || `${wsProtocol}//${window.location.host}`;
    const wsUrl = `${baseUrl}/ws/ai/${userId}/`;
    
    console.log('Connecting to WebSocket:', wsUrl);
    setConnectionState('connecting');
    
    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('WebSocket connected successfully');
        setIsConnected(true);
        setError(null);
        setConnectionState('connected');
        reconnectAttemptsRef.current = 0;
        
        // Send authentication
        if (token) {
          ws.send(JSON.stringify({
            type: 'authenticate',
            token: token
          }));
        }
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('WebSocket message received:', data);
          setLastMessage({ 
            data, 
            timestamp: Date.now(),
            raw: event.data 
          });
          
          // Handle specific message types
          switch (data.type) {
            case 'connection_established':
              console.log('Connection established:', data.message);
              break;
            case 'error':
              console.error('WebSocket error:', data.message);
              break;
          }
        } catch (err) {
          console.error('Error parsing WebSocket message:', err, event.data);
        }
      };

      ws.onclose = (event) => {
        console.log('WebSocket disconnected:', {
          code: event.code,
          reason: event.reason,
          wasClean: event.wasClean
        });
        
        setIsConnected(false);
        setConnectionState('disconnected');
        
        // Only attempt reconnection for unexpected closures
        if (event.code !== 1000 && reconnectAttemptsRef.current < maxReconnectAttempts) {
          reconnectTimeoutRef.current = setTimeout(() => {
            reconnectAttemptsRef.current++;
            console.log(`Reconnecting... Attempt ${reconnectAttemptsRef.current}`);
            connect(userId);
          }, Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 30000));
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error event:', error);
        setError('Connection error occurred');
        setConnectionState('error');
      };

    } catch (err) {
      console.error('Failed to create WebSocket:', err);
      setError('Failed to connect to WebSocket server');
      setConnectionState('error');
    }
  }, []);

  const sendMessage = useCallback((data) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      try {
        const message = typeof data === 'string' ? data : JSON.stringify(data);
        wsRef.current.send(message);
        console.log('WebSocket message sent:', data);
        return true;
      } catch (err) {
        console.error('Error sending WebSocket message:', err);
        return false;
      }
    } else {
      console.warn('WebSocket not connected, current state:', wsRef.current?.readyState);
      return false;
    }
  }, []);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    if (wsRef.current) {
      wsRef.current.close(1000, 'User disconnected');
      wsRef.current = null;
    }
    
    setIsConnected(false);
    setConnectionState('disconnected');
    setError(null);
  }, []);

  const sendPing = useCallback(() => {
    if (isConnected && wsRef.current?.readyState === WebSocket.OPEN) {
      sendMessage({ 
        type: 'ping', 
        timestamp: Date.now() 
      });
    }
  }, [isConnected, sendMessage]);

  // Auto-connect on mount or when userId changes
  useEffect(() => {
    const storedUserId = localStorage.getItem('user_id') || userId;
    if (storedUserId) {
      connect(storedUserId);
    }

    // Cleanup on unmount
    return () => {
      disconnect();
    };
  }, [connect, disconnect, userId]);

  // Ping to keep connection alive
  useEffect(() => {
    if (!isConnected) return;

    const pingInterval = setInterval(() => {
      sendPing();
    }, 25000); // Every 25 seconds

    return () => clearInterval(pingInterval);
  }, [isConnected, sendPing]);

  return {
    isConnected,
    lastMessage,
    error,
    sendMessage,
    disconnect,
    reconnect: () => {
      const userId = localStorage.getItem('user_id') || userId;
      if (userId) connect(userId);
    },
    connectionState,
    sendPing
  };
}