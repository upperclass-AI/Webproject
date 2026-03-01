// hooks/useAITutor.js
import { useState, useCallback, useEffect } from 'react';
import { aiTutorService, wsService } from '../services/apiService';

export function useAITutor() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  // Connect WebSocket
  useEffect(() => {
    const userId = localStorage.getItem('user_id') || JSON.parse(localStorage.getItem('user'))?.id;
    
    if (userId) {
      wsService.connect(userId);
      
      const handleConnected = () => setIsConnected(true);
      const handleDisconnected = () => setIsConnected(false);
      const handleMessage = (data) => {
        if (data.type === 'ai_message') {
          setMessages(prev => [...prev, {
            id: Date.now(),
            sender: 'ai',
            text: data.data.message,
            animation: data.data.animation,
            timestamp: new Date().toISOString()
          }]);
        }
      };

      wsService.on('connected', handleConnected);
      wsService.on('disconnected', handleDisconnected);
      wsService.on('message', handleMessage);

      // Load history
      loadHistory();

      return () => {
        wsService.off('connected', handleConnected);
        wsService.off('disconnected', handleDisconnected);
        wsService.off('message', handleMessage);
      };
    }
  }, []);

  const loadHistory = useCallback(async () => {
    try {
      const response = await aiTutorService.getHistory({ limit: 20 });
      if (response.data?.interactions) {
        const history = response.data.interactions.map(msg => ({
          id: msg.id,
          sender: msg.user_message ? 'user' : 'ai',
          text: msg.user_message || msg.ai_response,
          timestamp: msg.created_at,
          animation: msg.metadata?.animation_triggered
        }));
        setMessages(history);
      }
    } catch (err) {
      console.error('Error loading history:', err);
    }
  }, []);

  const sendMessage = useCallback(async (message, context = {}) => {
    if (!message.trim()) return;

    // Add user message immediately
    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text: message,
      timestamp: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    try {
      // Send to backend
      const response = await aiTutorService.chat({
        message,
        context,
        stream: false
      });

      // Add AI response
      const aiMessage = {
        id: response.data.id || Date.now() + 1,
        sender: 'ai',
        text: response.data.message,
        animation: response.data.animation_sequence?.[0]?.animation || 'speaking',
        timestamp: response.data.timestamp || new Date().toISOString()
      };
      
      setMessages(prev => [...prev, aiMessage]);

      // Send via WebSocket if available
      if (isConnected) {
        wsService.send({
          type: 'user_message',
          data: userMessage
        });
      }

    } catch (err) {
      console.error('Error sending message:', err);
      setError(err.response?.data?.error || 'Failed to send message');
    } finally {
      setIsLoading(false);
    }
  }, [isConnected]);

  const clearConversation = useCallback(() => {
    setMessages([]);
  }, []);

  return {
    messages,
    sendMessage,
    isLoading,
    error,
    clearConversation,
    isConnected
  };
}