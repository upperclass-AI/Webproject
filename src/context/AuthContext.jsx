// context/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../services/api'; // Your existing API service
import { authAPI } from '../services/apiService';

// Create context
const AuthContext = createContext();

// Create custom hook
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Provider component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [authStep, setAuthStep] = useState(1); // 1-5 steps
  const [authData, setAuthData] = useState({
    email: '',
    firstName: '',
    lastName: '',
    otp: '',
    password: '',
    confirmPassword: ''
  });

  // Check auth status on mount
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('access_token');
      const storedUser = localStorage.getItem('user');

      if (token && storedUser) {
        try {
          setUser(JSON.parse(storedUser));
          await loadUserData();
        } catch (err) {
          console.error('Auth initialization error:', err);
          localStorage.clear();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  // context/AuthContext.jsx - Fix loadUserData
const loadUserData = async () => {
  try {
    const [profileRes, dashboardRes] = await Promise.all([
      authAPI.getProfile().catch(() => ({ data: {} })),
      api.get('/users/dashboard/').catch(() => ({ data: {} })), // Use api instead of dashboardAPI
    ]);

    setProfile(profileRes.data);
    
    if (dashboardRes.data?.user) {
      const updatedUser = { 
        ...JSON.parse(localStorage.getItem('user') || '{}'),
        ...dashboardRes.data.user 
      };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  } catch (err) {
    console.error('Failed to load user data:', err);
  }
};

  // Step 1: Email registration
  const registerEmail = async (email) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.post('/auth/register/email/', { email });
      
      // Store email and move to step 2
      setAuthData(prev => ({ ...prev, email }));
      setAuthStep(2);
      
      return { success: true, data: response.data };
    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'Email registration failed';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Send OTP
  const sendOTP = async (email) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.post('/auth/send-otp/', { email });
      
      setAuthStep(3);
      return { success: true, data: response.data };
    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'Failed to send OTP';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Verify OTP
  const verifyOTP = async (email, otp) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.post('/auth/verify-otp/', { email, otp });
      
      // Store OTP verification token
      setAuthData(prev => ({ ...prev, otp }));
      setAuthStep(4);
      
      return { success: true, data: response.data };
    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'Invalid OTP';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Step 4: Create password
  const createPassword = async (passwordData) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.post('/auth/create-password/', {
        email: authData.email,
        ...passwordData
      });
      
      // Store password data
      setAuthData(prev => ({ ...prev, ...passwordData }));
      setAuthStep(5);
      
      return { success: true, data: response.data };
    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'Failed to set password';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Step 5: Complete registration
  const completeRegistration = async (userData) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.post('/auth/complete-registration/', {
        email: authData.email,
        ...userData
      });
      
      const { user, tokens } = response.data;

      // Store tokens and user data
      localStorage.setItem('access_token', tokens.access);
      localStorage.setItem('refresh_token', tokens.refresh);
      localStorage.setItem('user', JSON.stringify(user));

      setUser(user);
      setAuthStep(1); // Reset to step 1
      setAuthData({
        email: '',
        firstName: '',
        lastName: '',
        otp: '',
        password: '',
        confirmPassword: ''
      });
      
      return { success: true, user };
    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'Registration failed';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Login with email/password (for returning users)
  const login = async (email, password) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.post('/auth/login/', { email, password });
      const { user, tokens, profile } = response.data;

      // Store tokens and user data
      localStorage.setItem('access_token', tokens.access);
      localStorage.setItem('refresh_token', tokens.refresh);
      localStorage.setItem('user', JSON.stringify(user));

      setUser(user);
      setProfile(profile);

      return { success: true, user };
    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'Login failed';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout/');
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      // Clear local storage
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user');
      
      // Reset state
      setUser(null);
      setProfile(null);
      setError(null);
      setAuthStep(1);
      setAuthData({
        email: '',
        firstName: '',
        lastName: '',
        otp: '',
        password: '',
        confirmPassword: ''
      });
    }
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await api.patch('/auth/profile/', profileData);
      setProfile(response.data.profile);
      
      // Update user in localStorage
      const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
      if (response.data.profile.first_name) {
        storedUser.first_name = response.data.profile.first_name;
        storedUser.last_name = response.data.profile.last_name;
        localStorage.setItem('user', JSON.stringify(storedUser));
        setUser(storedUser);
      }
      
      return { success: true, profile: response.data.profile };
    } catch (err) {
      const errorMsg = err.response?.data || 'Update failed';
      return { success: false, error: errorMsg };
    }
  };

  const updateAuthData = (data) => {
    setAuthData(prev => ({ ...prev, ...data }));
  };

  const resetAuthFlow = () => {
    setAuthStep(1);
    setAuthData({
      email: '',
      firstName: '',
      lastName: '',
      otp: '',
      password: '',
      confirmPassword: ''
    });
    setError(null);
  };

  const value = {
    user,
    profile,
    loading,
    error,
    authStep,
    authData,
    
    // 5-step auth functions
    registerEmail,
    sendOTP,
    verifyOTP,
    createPassword,
    completeRegistration,
    
    // Other auth functions
    login,
    logout,
    updateProfile,
    updateAuthData,
    resetAuthFlow,
    
    isAuthenticated: !!user,
    refreshUserData: loadUserData,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Export the context itself
export default AuthContext;