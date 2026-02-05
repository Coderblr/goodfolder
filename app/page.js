"use client";
import { useState, useEffect } from "react";
import LoginPage from "./components/Login/LoginPage";
import Dashboard from "./components/Dashboard/Dashboard";

export default function App() {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check for token on load
  useEffect(() => {
    const storedToken = localStorage.getItem("userToken");
    const storedUser = localStorage.getItem("userData");

    if (storedToken && storedUser) {
      setToken(storedToken);
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Failed to parse user data", e);
        localStorage.removeItem("userData");
      }
    }
    setLoading(false);
  }, []);

  const handleLogin = (authToken, userData) => {
    localStorage.setItem("userToken", authToken);
    // Ensure we store stringified JSON
    localStorage.setItem("userData", JSON.stringify(userData));
    setToken(authToken);
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem("userToken");
    localStorage.removeItem("userData");
    setToken(null);
    setUser(null);
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        color: '#2c0e6f',
        fontFamily: 'sans-serif'
      }}>
        Loading...
      </div>
    );
  }

  if (!token) {
    return <LoginPage onLoginSuccess={handleLogin} />;
  }

  return <Dashboard user={user} onLogout={handleLogout} />;
}
