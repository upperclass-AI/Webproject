// src/auth/success.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../Navbar";
import api from "../services/api";

export default function Success() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [userData, setUserData] = useState(null);
  
  const navigate = useNavigate();

  useEffect(() => {
    const completeRegistration = async () => {
      try {
        const registrationData = JSON.parse(localStorage.getItem('registration_data') || '{}');
        const tempUserId = localStorage.getItem('temp_user_id');
        
        if (!registrationData.email || !tempUserId) {
          navigate("/auth");
          return;
        }

        // Complete registration
        const response = await api.post('/auth/complete-registration/', {
          email: registrationData.email,
          first_name: registrationData.firstName,
          last_name: registrationData.lastName,
          user_level: "beginner"
        });

        if (response.data.user && response.data.tokens) {
          // Store tokens and user data
          localStorage.setItem('access_token', response.data.tokens.access);
          localStorage.setItem('refresh_token', response.data.tokens.refresh);
          localStorage.setItem('user', JSON.stringify(response.data.user));
          
          setUserData(response.data.user);
          
          // Clear temporary data
          localStorage.removeItem('registration_data');
          localStorage.removeItem('verification_token');
          localStorage.removeItem('temp_user_id');
        }
      } catch (err) {
        const errorMsg = err.response?.data?.error || "Registration failed. Please try again.";
        setError(errorMsg);
      } finally {
        setLoading(false);
      }
    };

    completeRegistration();
  }, [navigate]);

  const handleGoToDashboard = () => {
    navigate("/dashboard");
  };

  const handleGoToLogin = () => {
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Completing registration...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl text-red-600">✗</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Registration Failed</h1>
          <p className="text-red-600 mb-6">{error}</p>
          <button
            onClick={() => navigate("/auth")}
            className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Navbar />
      
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white text-center">
          <h1 className="text-3xl font-bold mb-2">Account Created!</h1>
          <p className="opacity-90">Welcome to Upperclass AI</p>
        </div>

        {/* Success Message */}
        <div className="p-8 text-center">
          <div className="mb-6">
            <div className="w-24 h-24 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl font-bold text-white">✓</span>
            </div>
            
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Welcome, {userData?.first_name || "Student"}!
            </h2>
            
          </div>

          <div className="space-y-4">
            <button
              onClick={handleGoToDashboard}
              className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold"
            >
              Go to Dashboard
            </button>
          
          </div>

        </div>
      </div>
    </div>
  );
}