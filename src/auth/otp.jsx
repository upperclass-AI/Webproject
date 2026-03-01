// src/auth/OTP.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../Navbar";
import api from "../services/api";

export default function Otp() {
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [email, setEmail] = useState("");
  
  const navigate = useNavigate();

  useEffect(() => {
    // Get email from localStorage
    const registrationData = JSON.parse(localStorage.getItem('registration_data') || '{}');
    if (!registrationData.email) {
      navigate("/auth");
      return;
    }
    setEmail(registrationData.email);

    // Start timer for resend OTP
    const interval = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [navigate]);

  const handleOtpChange = (index, value) => {
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      // Auto-focus next input
      if (value && index < 3) {
        document.getElementById(`otp-${index + 1}`).focus();
      }
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`).focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    
    const otpCode = otp.join("");
    if (otpCode.length !== 4) {
      setError("Please enter all 4 digits");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post('/auth/verify-otp/', {
        email: email,
        otp: otpCode
      });

      if (response.data.verification_token) {
        // Store verification token
        localStorage.setItem('verification_token', response.data.verification_token);
        navigate("/auth/createpassword");
      }
    } catch (err) {
      const errorMsg = err.response?.data?.error || "Invalid OTP. Please try again.";
      setError(errorMsg);
      
      // Clear OTP on error
      setOtp(["", "", "", ""]);
      document.getElementById("otp-0").focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setLoading(true);
    setError("");
    
    try {
      await api.post('/auth/send-otp/', { email });
      setTimer(60);
      setCanResend(false);
      setOtp(["", "", "", ""]);
      document.getElementById("otp-0").focus();
      alert("New OTP sent! Check your email or Django console.");
    } catch (err) {
      setError("Failed to resend OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Development helper: Get OTP from console
  const getDebugOTP = async () => {
    try {
      const response = await api.post('/auth/get-otp/', { email });
      if (response.data.otp) {
        const debugOtp = response.data.otp.slice(0, 4);
        const otpArray = debugOtp.split("");
        setOtp(otpArray);
        alert(`Development OTP: ${debugOtp}\nExpires in: ${response.data.expires_in} seconds`);
      }
    } catch (error) {
      console.error('Failed to get debug OTP:', error);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Navbar />
      
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white text-center">
          <div className="w-16 h-16 bg-white/20 rounded-full mx-auto mb-4 flex items-center justify-center">
            <span className="text-2xl font-bold text-white">✓</span>
          </div>
          <h1 className="text-3xl font-bold mb-2">Verify Email</h1>
          <p className="opacity-90">Enter the 4-digit code sent to your email</p>
          <p className="text-sm mt-2 font-medium">{email}</p>
        </div>

        {/* Form */}
        <div className="p-8">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex justify-center gap-4">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  id={`otp-${index}`}
                  type="text"
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  maxLength="1"
                  required
                  className="w-16 h-16 text-3xl text-center border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition"
                />
              ))}
            </div>

            <p className="text-center text-gray-600 text-sm">
              We sent a 4-digit code to {email}
            </p>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-lg font-semibold transition ${
                loading
                  ? "bg-blue-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
              } text-white`}
            >
              {loading ? "Verifying..." : "Verify Code"}
            </button>
          </form>

          <div className="mt-6 space-y-3">
            <div className="text-center">
              {!canResend ? (
                <p className="text-gray-600">
                  Resend code in <span className="font-bold">{timer}</span> seconds
                </p>
              ) : (
                <button
                  onClick={handleResendOTP}
                  disabled={loading}
                  className="text-blue-600 hover:text-blue-800 font-medium"
                >
                  Resend Code
                </button>
              )}
            </div>


            <div className="text-center">
              <button
                onClick={() => navigate("/auth")}
                className="text-gray-600 hover:text-gray-800 text-sm"
              >
                Wrong email? Go back
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}