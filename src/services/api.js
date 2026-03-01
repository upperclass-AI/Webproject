import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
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
        // Clear storage and redirect to login
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        window.location.href = '/auth';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register/', data),
  login: (data) => api.post('/auth/login/', data),
  logout: () => api.post('/auth/logout/'),
  getProfile: () => api.get('/auth/profile/'),
  updateProfile: (data) => api.patch('/auth/profile/', data),
  changePassword: (data) => api.post('/auth/change-password/', data),
};

// Courses API
export const coursesAPI = {
  getAll: (params) => api.get('/courses/courses/', { params }),
  getById: (id) => api.get(`/courses/courses/${id}/`),
  enroll: (id) => api.post(`/courses/courses/${id}/enroll/`),
  getLessons: (id) => api.get(`/courses/courses/${id}/lessons/`),
  getProgress: (id) => api.get(`/courses/courses/${id}/progress/`),
  updateProgress: (lessonId, data) => api.post(`/lessons/${lessonId}/update-progress/`, data),
};

// AI Tutor API
export const aiAPI = {
  chat: (data) => api.post('/ai/chat/', data),
  getHistory: (params) => api.get('/ai/interactions/', { params }),
  getStats: () => api.get('/ai/stats/'),
};

// Dashboard API
export const dashboardAPI = {
  getDashboard: () => api.get('/users/dashboard/'),
  getAchievements: () => api.get('/users/achievements/'),
};

// Subscription API
export const subscriptionAPI = {
  getPlans: () => api.get('/users/subscription/plans/'),
};

// User API (if you need it)
export const userAPI = {
  getProfile: () => api.get('/users/profile/'),
  updateProfile: (data) => api.patch('/users/profile/', data),
  getSettings: () => api.get('/users/settings/'),
  updateSettings: (data) => api.patch('/users/settings/', data),
};

export default api;