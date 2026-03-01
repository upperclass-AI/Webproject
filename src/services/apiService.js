// services/apiService.js - Complete with WebSocket
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        const response = await axios.post(`${API_BASE_URL}/auth/token/refresh/`, {
          refresh: refreshToken,
        });

        const { access } = response.data;
        localStorage.setItem('access_token', access);

        originalRequest.headers.Authorization = `Bearer ${access}`;
        return api(originalRequest);
      } catch (refreshError) {
        localStorage.clear();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// ===== AUTH API =====
export const authAPI = {
  // Traditional auth
  register: (data) => api.post('/auth/register/', data),
  login: (data) => api.post('/auth/login/', data),
  logout: () => api.post('/auth/logout/'),
  getProfile: () => api.get('/auth/profile/'),
  updateProfile: (data) => api.patch('/auth/profile/', data),
  changePassword: (data) => api.post('/auth/change-password/', data),
  
  // 4-step auth
  registerEmail: (data) => api.post('/auth/register/email/', data),
  sendOTP: (data) => api.post('/auth/send-otp/', data),
  verifyOTP: (data) => api.post('/auth/verify-otp/', data),
  createPassword: (data) => api.post('/auth/create-password/', data),
  completeRegistration: (data) => api.post('/auth/complete-registration/', data),
  
  // Debug endpoint
  getOTP: (data) => api.post('/auth/get-otp/', data),
};

// ===== AI TUTOR API =====
export const aiTutorService = {
  // Chat with AI
  chat: (data) => api.post('/ai/chat/', data),
  
  // Streaming chat
  chatStream: (data) => api.post('/ai/chat/stream/', data),
  
  // Get interaction history
  getHistory: (params) => api.get('/ai/interactions/', { params }),
  
  // Get AI stats
  getStats: () => api.get('/ai/stats/'),
  
  // Trigger animation
  triggerAnimation: (animationName, context = {}) => 
    api.post('/ai/animate/', { animation: animationName, context }),
  
  // Get avatar animations
  getAnimations: () => api.get('/ai/animations/'),
  
  // Learning paths
  startLearningPath: (data) => api.post('/ai/learning-paths/', data),
  getLearningPaths: (params) => api.get('/ai/learning-paths/', { params }),
  updateLearningPath: (id, data) => api.patch(`/ai/learning-paths/${id}/`, data),
  
  // Practice problems
  getPracticeProblems: (params) => api.get('/ai/practice-problems/', { params }),
  submitSolution: (problemId, solution) => 
    api.post(`/ai/practice-problems/${problemId}/submit/`, { solution }),
  
  // Rate interaction
  rateInteraction: (interactionId, rating, feedback = '') => 
    api.patch(`/ai/interactions/${interactionId}/`, { user_rating: rating, user_feedback: feedback }),
  
  // Clear conversation
  clearConversation: () => api.delete('/ai/interactions/clear/'),
  
  // Model selection
  selectModel: (model) => api.post('/ai/model/select/', { model }),
  testModel: (model) => api.post('/ai/model/test/', { model }),
};

//  COURSES API 
export const coursesAPI = {
  // Courses
  getAll: (params) => api.get('/courses/courses/', { params }),
  getById: (id) => api.get(`/courses/courses/${id}/`),
  enroll: (id) => api.post(`/courses/courses/${id}/enroll/`),
  
  // Lessons
  getLessons: (id) => api.get(`/courses/courses/${id}/lessons/`),
  getLesson: (id) => api.get(`/courses/lessons/${id}/`),
  updateLessonProgress: (lessonId, data) => api.post(`/courses/lessons/${lessonId}/update-progress/`, data),
  
  // Progress
  getProgress: (id) => api.get(`/courses/courses/${id}/progress/`),
  getUserProgress: () => api.get('/courses/progress/'),
  
  // Categories & featured
  getCategories: () => api.get('/courses/categories/'),
  getFeatured: () => api.get('/courses/featured/'),
  getRecommended: () => api.get('/courses/recommended/'),
  
  // Reviews
  getReviews: (courseId) => api.get(`/courses/courses/${courseId}/reviews/`),
  createReview: (courseId, data) => api.post(`/courses/courses/${courseId}/reviews/`, data),
};

//  DASHBOARD API 
export const dashboardAPI = {
  getDashboard: () => api.get('/users/dashboard/'),
  getAchievements: () => api.get('/users/achievements/'),
  getTimeSpent: () => api.get('/users/time-spent/'),
  getProgress: () => api.get('/users/progress/'),
};

// ===== USER API =====
export const userAPI = {
  // Profile
  getProfile: () => api.get('/users/profile/'),
  updateProfile: (data) => api.patch('/users/profile/', data),
  
  // Settings
  getSettings: () => api.get('/users/settings/'),
  updateSettings: (data) => api.patch('/users/settings/', data),
  
  // Avatar
  uploadAvatar: (formData) => api.post('/users/avatar/', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  }),
  
  // Notifications
  getNotifications: () => api.get('/users/notifications/'),
  markNotificationRead: (id) => api.post(`/users/notifications/${id}/read/`),
  markAllNotificationsRead: () => api.post('/users/notifications/mark-all-read/'),
};

// ===== SUBSCRIPTION API =====
export const subscriptionAPI = {
  getPlans: () => api.get('/users/subscription/plans/'),
  getCurrent: () => api.get('/users/subscription/current/'),
  subscribe: (planId) => api.post(`/users/subscription/subscribe/${planId}/`),
  cancel: () => api.post('/users/subscription/cancel/'),
  updatePayment: (data) => api.post('/users/subscription/update-payment/', data),
};

//===== WEB SOCKET SERVICE =====
export class WebSocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectTimeout = null;
    this.pingInterval = null;
    this.userId = null;
  }

  connect(userId) {
    this.userId = userId;
    
    if (!userId) {
      console.warn('WebSocket: No user ID provided');
      return;
    }
    
    if (this.socket) {
      this.disconnect();
    }

    // FIX: Get base URL from environment or current location
    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const baseUrl = import.meta.env.VITE_WS_URL || `${wsProtocol}//${window.location.host}`;
    
    // FIX: Use the correct Django URL pattern
    const wsUrl = `${baseUrl}/ws/ai/${userId}/`;
    
    console.log('Connecting to WebSocket:', wsUrl);
    
    try {
      this.socket = new WebSocket(wsUrl);

      this.socket.onopen = () => {
        console.log('WebSocket connected successfully');
        this.reconnectAttempts = 0;
        this.emit('connected', { userId, timestamp: Date.now() });
        
        // Start ping interval
        this.pingInterval = setInterval(() => {
          if (this.isConnected()) {
            this.send({ type: 'ping', timestamp: Date.now() });
          }
        }, 30000);
      };


      this.socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.emit('message', data);
        } catch (err) {
          console.error('WebSocket message parse error:', err);
        }
      };

      this.socket.onclose = (event) => {
        console.log('WebSocket disconnected:', event.code, event.reason);
        this.emit('disconnected', { code: event.code, reason: event.reason });
        
        // Clear ping interval
        if (this.pingInterval) {
          clearInterval(this.pingInterval);
          this.pingInterval = null;
        }
        
        // Attempt reconnection
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnectTimeout = setTimeout(() => {
            this.reconnectAttempts++;
            console.log(`Reconnecting... Attempt ${this.reconnectAttempts}`);
            if (this.userId) {
              this.connect(this.userId);
            }
          }, Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000));
        }
      };

      this.socket.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.emit('error', { type: 'socket_error', error });
      };

    } catch (err) {
      console.error('Failed to create WebSocket:', err);
    }
  }

  send(data) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      try {
        this.socket.send(JSON.stringify(data));
        return true;
      } catch (err) {
        console.error('Error sending WebSocket message:', err);
        return false;
      }
    } else {
      console.warn('WebSocket not connected');
      return false;
    }
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event);
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (err) {
          console.error(`Error in ${event} listener:`, err);
        }
      });
    }
  }

  disconnect() {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
    
    if (this.socket) {
      this.socket.close(1000, 'Client disconnected');
      this.socket = null;
    }
    
    this.listeners.clear();
    this.reconnectAttempts = 0;
  }

  isConnected() {
    return this.socket && this.socket.readyState === WebSocket.OPEN;
  }

  getConnectionState() {
    if (!this.socket) return 'DISCONNECTED';
    switch (this.socket.readyState) {
      case WebSocket.CONNECTING: return 'CONNECTING';
      case WebSocket.OPEN: return 'CONNECTED';
      case WebSocket.CLOSING: return 'CLOSING';
      case WebSocket.CLOSED: return 'DISCONNECTED';
      default: return 'UNKNOWN';
    }
  }
}

// Create a singleton instance
export const wsService = new WebSocketService();

// ===== HOOK FOR WEB SOCKET =====
// Update useWebSocket hook
export const useWebSocket = (userId) => {
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!userId) {
      console.warn('useWebSocket: No user ID provided');
      return;
    }

    const handleConnected = () => {
      console.log('useWebSocket: Connected');
      setIsConnected(true);
      setError(null);
    };
    
    const handleDisconnected = () => {
      console.log('useWebSocket: Disconnected');
      setIsConnected(false);
    };
    
    const handleMessage = (data) => {
      setLastMessage({ data, timestamp: Date.now() });
    };
    
    const handleError = (err) => {
      console.error('useWebSocket error:', err);
      setError(err);
      setIsConnected(false);
    };

    wsService.on('connected', handleConnected);
    wsService.on('disconnected', handleDisconnected);
    wsService.on('message', handleMessage);
    wsService.on('error', handleError);

    // Connect WebSocket
    wsService.connect(userId);

    return () => {
      wsService.off('connected', handleConnected);
      wsService.off('disconnected', handleDisconnected);
      wsService.off('message', handleMessage);
      wsService.off('error', handleError);
      wsService.disconnect();
    };
  }, [userId]);

  const sendMessage = useCallback((data) => {
    return wsService.send(data);
  }, []);

  return {
    isConnected,
    lastMessage,
    error,
    sendMessage,
    disconnect: () => wsService.disconnect(),
    reconnect: () => userId && wsService.connect(userId),
    connectionState: wsService.getConnectionState()
  };
};

// Default export
export default api;