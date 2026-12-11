import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Welcome.css";
import { API_URL } from "../config";

function Welcome() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async () => {
    setError("");

    try {
      const response = await fetch(`${API_URL}/auth/login`,  {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login failed.");
        return;
      }

      localStorage.setItem("token", data.accessToken);

      if (data.user.role === "PATIENT") {
        if (data.user.setupComplete) {
        navigate("/patient/home");
          } else {
        navigate("/setup/patient");
          }
      } else if (data.user.role === "CAREGIVER") {
      navigate("/caregiver/dashboard");
  }
    } catch {
      setError("Could not connect to the server.");
    }
  };

  return (
    <div className="welcome-page">
      <div className="top-brand">
        <div className="logo-mark">💊</div>

        <div>
          <h1>MediSpenser</h1>
          <p>Medication reminders, made more familiar.</p>
        </div>
      </div>

      <div className="login-column">
        <div className="login-section">
          <h2>Welcome Back</h2>

          <p className="login-description">
            Log in to manage medications and reminders.
          </p>

          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />

          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
          />

          {error && <p className="login-error">{error}</p>}

          <button className="login-button" onClick={handleLogin}>
            Log In
          </button>
        </div>

        <div className="signup-section">
          <p>New to MediSpenser?</p>

          <button
            className="create-account-button"
            onClick={() => navigate("/signup/role")}
          >
            Create Account
          </button>
        </div>
      </div>
    </div>
  );
}

export default Welcome;