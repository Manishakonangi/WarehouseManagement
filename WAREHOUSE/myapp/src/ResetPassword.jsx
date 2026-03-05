import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function ResetPassword() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const location = useLocation();
  const navigate = useNavigate();

  
  const email = location.state?.email || "";

  const isValidPassword = (pwd) =>
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(pwd);

  const resetPassword = () => {
    setError("");

    if (!newPassword || !confirmPassword) {
      setError("Please fill all fields");
      return;
    }

    if (!isValidPassword(newPassword)) {
      setError(
        "Password must be at least 8 characters, include uppercase, lowercase, and a number."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    
    const existing = JSON.parse(
      localStorage.getItem("userPasswords") || "{}"
    );

    existing[email] = newPassword;
    localStorage.setItem("userPasswords", JSON.stringify(existing));

    
    navigate("/", { replace: true });
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-950 px-4 text-white">
      <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-xl p-8 shadow-2xl">
        <h2 className="text-2xl font-semibold mb-2">Reset Password</h2>

        <p className="text-slate-400 mb-6">
          Enter your new password below.
        </p>

        <label className="block text-sm mb-1">New Password</label>
        <input
          type="password"
          placeholder="Enter new password"
          value={newPassword}
          onChange={(e) => {
            setNewPassword(e.target.value);
            setError("");
          }}
          className="w-full mb-4 px-4 py-2 rounded-md bg-slate-950 border border-slate-700 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
        />

        <label className="block text-sm mb-1">Confirm Password</label>
        <input
          type="password"
          placeholder="Confirm new password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            setError("");
          }}
          className="w-full mb-2 px-4 py-2 rounded-md bg-slate-950 border border-slate-700 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
        />

        {error && (
          <p className="text-red-400 text-xs mb-4">{error}</p>
        )}

        <button
          onClick={resetPassword}
          className="w-full bg-blue-600 hover:bg-blue-700 py-2 rounded-md font-semibold transition"
        >
          Reset Password
        </button>

        <div className="mt-6 text-center">
          <button
            onClick={() => navigate("/")}
            className="text-sm text-blue-400 hover:underline"
          >
            Back to Login
          </button>
        </div>
      </div>
    </div>
  );
}
