import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login({ setUser }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  /* ================= GET STAFF ================= */
  const getStaff = (mail) => {
    const staff =
      JSON.parse(localStorage.getItem("staff_accounts")) || [];

    return staff.find(
      (s) =>
        s.email?.toLowerCase().trim() ===
        mail.toLowerCase().trim()
    );
  };

  /* ================= LOGIN ================= */
  const login = async () => {
    setError("");

    if (!email || !password) {
      setError("Enter email & password");
      return;
    }

    try {
      const res = await fetch(
        "http://localhost:8082/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.toLowerCase().trim(),
            password,
          }),
        }
      );

      if (!res.ok) {
        setError("Invalid credentials");
        return;
      }

      const data = await res.json();

      /* ===== Decode JWT ===== */
      const payload = JSON.parse(
        atob(data.token.split(".")[1])
      );

      console.log("JWT PAYLOAD =", payload);

      /* ===== Extract Role ===== */
      const rawRole =
        payload.role ||
        payload.roles?.[0] ||
        payload.authorities?.[0] ||
        "";

      const cleanRole = rawRole
        .replace("ROLE_", "")
        .toLowerCase()
        .trim();

      console.log("CLEAN ROLE =", cleanRole);

      const jwtEmail = payload.sub;

      let name = "";
      let staffId = null;

      /* ===== STAFF VALIDATION ===== */
      if (cleanRole !== "admin") {
        const staff = getStaff(jwtEmail);

        if (!staff) {
          setError(
            "Admin has not created your staff account"
          );
          return;
        }

        if (
          staff.status?.toLowerCase().trim() !==
          "active"
        ) {
          setError("Admin approval pending");
          return;
        }

        name = staff.name;
        staffId = staff.id;
      } else {
        name = "Admin";
      }

      /* ===== STORE TOKEN ===== */
     /* ===== CLEAR OLD LOGIN ===== */
localStorage.removeItem("user");
localStorage.removeItem("token");

/* ===== STORE TOKEN ===== */
localStorage.setItem("token", data.token);
      const user = {
        email: jwtEmail,
        role: cleanRole,
        name,
        staffId,
      };

      localStorage.setItem(
        "user",
        JSON.stringify(user)
      );

      if (setUser) {
        setUser(user);
      }

      /* ===== NAVIGATION ===== */
      if (cleanRole === "admin") {
        navigate("/admin", { replace: true });

      } else if (cleanRole === "supervisor") {
        navigate("/supervisor", {
          replace: true,
        });

      } else if (cleanRole === "worker") {
        navigate("/worker", {
          replace: true,
        });

      } else {
        setError("Invalid role");
      }

    } catch (err) {
      console.log(err);
      setError("Server error");
    }
  };

  /* ================= SIGNUP ================= */
  const signup = async () => {
    setError("");

    if (!email || !password) {
      setError("Enter email & password");
      return;
    }

    try {
      const res = await fetch(
        "http://localhost:8082/auth/signup",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
    body: JSON.stringify({
  email: email.toLowerCase().trim(),
  password,
  role: selectedRole,
})
        }
      );

      const data = await res.text();

      if (!res.ok) {
        setError(data || "Signup failed");
        return;
      }

      alert("Signup successful! Please login.");

      setIsSignup(false);
      setEmail("");
      setPassword("");

    } catch (err) {
      console.log(err);
      setError("Server error");
    }
  };

  /* ================= ENTER KEY ================= */
  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      isSignup ? signup() : login();
    }
  };

  /* ================= UI ================= */
  return (
    <div
      className="relative min-h-screen flex justify-center items-center pb-16 bg-cover bg-center"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1920&q=80')",
      }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/60 z-0"></div>

      {/* Card */}
      <div className="relative z-10 w-full max-w-md px-4">
        <div className="bg-slate-900/90 backdrop-blur-md p-8 rounded-2xl shadow-2xl text-white">

          <h2 className="text-3xl font-bold mb-6 text-center">
            {isSignup ? "Signup" : "LogisticsOS"}
          </h2>

          {/* EMAIL */}
          <label className="text-sm">
            Enter email
          </label>

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            onKeyDown={handleKeyPress}
            className="w-full mb-4 p-3 rounded bg-slate-800 border border-slate-600 focus:ring-2 focus:ring-blue-600 outline-none"
          />

          {/* PASSWORD */}
          <label className="text-sm">
            Enter password
          </label>

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            onKeyDown={handleKeyPress}
            className="w-full p-3 rounded bg-slate-800 border border-slate-600 focus:ring-2 focus:ring-blue-600 outline-none"
          />

          {/* FORGOT PASSWORD */}
          {!isSignup && (
            <div className="text-right mt-2 mb-4">
              <span
                onClick={() =>
                  navigate("/forgot-password")
                }
                className="text-sm text-blue-400 hover:underline cursor-pointer"
              >
                Forgot Password?
              </span>
            </div>
          )}

          {/* ERROR */}
          {error && (
            <p className="text-red-400 text-sm mb-3">
              {error}
            </p>
          )}

          {/* BUTTON */}
          <button
            onClick={isSignup ? signup : login}
            className="w-full bg-blue-600 hover:bg-blue-700 py-3 rounded-lg font-semibold transition"
          >
            {isSignup ? "Signup" : "Login"}
          </button>

          {/* TOGGLE */}
          <p
            className="text-center text-blue-400 cursor-pointer mt-5"
            onClick={() => {
              setIsSignup(!isSignup);
              setError("");
            }}
          >
            {isSignup
              ? "Already have an account? Login"
              : "First time user? Signup"}
          </p>

        </div>
      </div>

      {/* FOOTER */}
      <div className="fixed bottom-0 left-0 w-full text-center text-xs text-slate-300 py-3 bg-black/50 backdrop-blur-sm z-50">
        © {new Date().getFullYear()} LogisticsOS •
        Warehouse Management System
      </div>
    </div>
  );
}