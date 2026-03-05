import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const navigate = useNavigate();

  const isValidEmail = (value) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const sendResetLink = () => {
    setEmailError("");

    if (!email.trim()) {
      setEmailError("Email is required");
      return;
    }

    if (!isValidEmail(email)) {
      setEmailError("Enter a valid email address");
      return;
    }

    navigate("/reset-password", { state: { email } });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-950 to-black px-4 text-white">
      <div className="w-full max-w-md bg-slate-900/90 backdrop-blur-md border border-slate-700 rounded-2xl p-8 shadow-2xl">

   
        <div className="flex justify-center mb-4">
          <div className="w-12 h-12 rounded-full bg-blue-600/20 flex items-center justify-center text-blue-400 text-xl">
            🔐
          </div>
        </div>

        <h2 className="text-2xl font-bold text-center mb-2">
          Forgot Password
        </h2>

        <p className="text-slate-400 text-sm text-center mb-6">
          Enter your email and we’ll send you a reset link
        </p>

    
        <div className="space-y-2">
          <label className="text-sm text-slate-300">Email address</label>

          <input
            type="email"
            placeholder="user@company.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setEmailError("");
            }}
            className={`w-full px-4 py-2 rounded-md bg-slate-950 border ${
              emailError ? "border-rose-500" : "border-slate-700"
            } placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 transition`}
          />

          {emailError && (
            <p className="text-rose-400 text-xs">{emailError}</p>
          )}
        </div>

        <button
          onClick={sendResetLink}
          disabled={!email}
          className="w-full mt-6 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 py-2 rounded-md font-semibold transition"
        >
          Send Reset Link
        </button>

  
        <div className="mt-6 text-center">
          <button
            onClick={() => navigate("/")}
            className="text-sm text-blue-400 hover:text-blue-300 hover:underline transition"
          >
            Back to Login
          </button>
        </div>
      </div>
    </div>
  );
}