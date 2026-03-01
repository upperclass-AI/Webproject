// src/auth/AuthPage.jsx
import { useState } from "react";
import Navbar from "../Navbar";
import { useNavigate } from "react-router-dom";
import { useAuth } from '../context/AuthContext';
import api from "../services/api";

export default function AuthPage() {
  const [signupData, setSignupData] = useState({
    firstName: "",
    lastName: "",
    email: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const { registerEmail } = useAuth();

  const handleSignupChange = (e) =>
    setSignupData({ ...signupData, [e.target.name]: e.target.value });

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Step 1: Register email and send OTP
      const response = await api.post('/auth/register/email/', {
        email: signupData.email,
        first_name: signupData.firstName,
        last_name: signupData.lastName
      });
      
      // Store user data in localStorage for next steps
      localStorage.setItem('registration_data', JSON.stringify({
        email: signupData.email,
        firstName: signupData.firstName,
        lastName: signupData.lastName
      }));
      
      // Navigate to OTP page
      navigate("/auth/otp");
      
    } catch (err) {
      const errorMsg = err.response?.data?.detail || 
                      err.response?.data?.email?.[0] || 
                      "Registration failed. Please try again.";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Navbar />
      
      {/* MAIN AUTH CARD */}
      <div className="relative bg-white rounded-2xl overflow-hidden shadow-2xl flex md:flex-row flex-col w-full max-w-sm md:max-w-[900px] h-auto md:h-[600px]">
        
        {/* BRANDING PANEL */}
        <div className="bg-gradient-to-br from-blue-900 to-indigo-900 text-white p-10 flex flex-col justify-center items-center w-full md:w-1/2 h-[250px] md:h-full">
          <div className="flex flex-col items-center text-center">
            <img 
            src="/assets/logo.png" 
            alt="Upperclass AI Logo"
         className="w-40 h-12 sm:w-50 sm:h-14 md:w-60 md:h-16 lg:w-[10rem] lg:h-10 xl:w-[13rem] xl:h-12 mr-8"
          />

            <p className="text-lg opacity-90">
              Join the future of AI education. Start learning today.
            </p>
          </div>
        </div>

        {/* SIGNUP PANEL */}
        <div className="bg-white p-8 md:p-10 w-full md:w-1/2 flex flex-col justify-center">
          <div className="mb-6">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Create Account</h1>
            <p className="text-gray-600 mt-2">Start your learning journey with us</p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Google Signup */}
          <button className="w-full py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition flex items-center justify-center gap-3 mb-6">
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            <span className="font-medium text-gray-700">Continue with Google</span>
          </button>

          {/* Divider */}
          <div className="my-6 flex items-center">
            <div className="flex-1 border-t border-gray-300"></div>
            <span className="px-4 text-gray-500 text-sm">Or sign up with</span>
            <div className="flex-1 border-t border-gray-300"></div>
          </div>

          <form onSubmit={handleSignupSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                <input
                  type="text"
                  name="firstName"
                  value={signupData.firstName}
                  onChange={handleSignupChange}
                  placeholder="Enter first name"
                  required
                  className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  value={signupData.lastName}
                  onChange={handleSignupChange}
                  placeholder="Enter last name"
                  required
                  className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
              <input
                type="email"
                name="email"
                value={signupData.email}
                onChange={handleSignupChange}
                placeholder="example@gmail.com"
                required
                className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-lg font-semibold transition ${
                loading
                  ? "bg-blue-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
              } text-white`}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          {/* Login Link */}
          <p className="text-center text-gray-600 mt-6">
            Already have an account?{" "}
            <button
              onClick={() => navigate("/login")}
              className="text-blue-600 font-semibold hover:text-blue-800"
            >
              Log in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}