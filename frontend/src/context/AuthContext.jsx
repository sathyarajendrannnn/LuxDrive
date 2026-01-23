import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5002';

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check localStorage on mount and validate token by calling /me
    const t = localStorage.getItem('luxedrive_token');
    if (t) {
      fetch(`${API_BASE}/api/auth/me`, { headers: { Authorization: `Bearer ${t}` } })
        .then(async (res) => {
          if (!res.ok) throw new Error('Invalid token');
          const data = await res.json();
          setToken(t);
          setUser(data.user);
          setIsAuthenticated(true);
        })
        .catch(() => {
          localStorage.removeItem('luxedrive_token');
          localStorage.removeItem('luxedrive_user');
          setToken(null);
          setUser(null);
          setIsAuthenticated(false);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();
      if (!res.ok) return { success: false, error: data.error || 'Login failed' };

      localStorage.setItem('luxedrive_token', data.token);
      localStorage.setItem('luxedrive_user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      setIsAuthenticated(true);
      return { success: true };
    } catch (err) {
      return { success: false, error: 'Login failed' };
    }
  };

  const signup = async (name, email, password) => {
    try {
      const res = await fetch(`${API_BASE}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });

      const data = await res.json();
      if (!res.ok) return { success: false, error: data.error || 'Signup failed' };

      localStorage.setItem('luxedrive_token', data.token);
      localStorage.setItem('luxedrive_user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      setIsAuthenticated(true);
      return { success: true };
    } catch (err) {
      return { success: false, error: 'Signup failed' };
    }
  };

  const logout = () => {
    localStorage.removeItem('luxedrive_token');
    localStorage.removeItem('luxedrive_user');
    setIsAuthenticated(false);
    setUser(null);
    setToken(null);
  };

  const getAuthHeaders = () => ({ Authorization: token ? `Bearer ${token}` : '' });

  const value = {
    isAuthenticated,
    user,
    token,
    loading,
    login,
    signup,
    logout,
    getAuthHeaders,
    API_BASE
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};