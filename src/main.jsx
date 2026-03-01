// main.jsx - Fixed with Navigate import
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"; // Added Navigate
import { AuthProvider } from './context/AuthContext';

import App from "./App";

/* PROVIDERS */
import { ThemeProvider } from "./context/ThemeContext";
import { SettingsProvider } from "./context/SettingsContext";

/* AUTH PAGES */
import AuthPage from "./auth/AuthPage.jsx";
import Login from "./auth/Login.jsx";
import Otp from "./auth/OTP.jsx";
import CreatePassword from "./auth/createpassword.jsx";
import Success from "./auth/success.jsx";
import ResetPassword from "./auth/ResetPassword.jsx";

/* DASHBOARD */
import Dashboard from "./dashboard/Dashboard.jsx";
import Overview from "./dashboard/overview.jsx";
import Courses from "./dashboard/courses.jsx";
import Achievements from "./dashboard/Achievements.jsx";
import Avatar from "./dashboard/avatar.jsx";
import Settings from "./dashboard/settings.jsx";

/* GENERAL PAGES */
import Pricing from "./pages/Pricing.jsx";
import About from "./pages/About.jsx";
import Course from "./pages/Course.jsx";
import Contact from "./pages/contact.jsx";
import CareerPath from "./CareerPath.jsx";

import "./index.css";

/* ============================
   🌙 APPLY THEME BEFORE REACT
   (prevents white flash)
=============================== */
const savedTheme = localStorage.getItem("theme");
if (savedTheme === "dark") {
  document.documentElement.classList.add("dark");
}

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('access_token');
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <SettingsProvider>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* MAIN APP */}
              <Route path="/" element={<App />} />

              {/* AUTH FLOW */}
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/auth/otp" element={<Otp />} />
              <Route path="/auth/createpassword" element={<CreatePassword />} />
              <Route path="/auth/success" element={<Success />} />
              <Route path="/auth/resetpassword" element={<ResetPassword />} />

              {/* DASHBOARD - PROTECTED */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }>
                <Route index element={<Overview />} />
                <Route path="courses" element={<Courses />} />
                <Route path="achievements" element={<Achievements />} />
                <Route path="avatar" element={<Avatar />} />
                <Route path="settings" element={<Settings />} />
              </Route>

              {/* GENERAL PAGES */}
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/about" element={<About />} />
              <Route path="/course" element={<Course />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/career-path/:id" element={<CareerPath />} />
              
              {/* CATCH ALL */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </SettingsProvider>
  </React.StrictMode>
);