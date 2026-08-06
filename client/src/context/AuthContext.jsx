import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('smarthire_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('smarthire_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      if (token) {
        try {
          const res = await authAPI.getMe();
          if (res.data.success) {
            setUser(res.data.user);
            localStorage.setItem('smarthire_user', JSON.stringify(res.data.user));
          }
        } catch (err) {
          console.error('Session expired:', err);
          logout();
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, [token]);

  const login = async (email, password) => {
    const res = await authAPI.login({ email, password });
    if (res.data.success) {
      setToken(res.data.token);
      setUser(res.data.user);
      localStorage.setItem('smarthire_token', res.data.token);
      localStorage.setItem('smarthire_user', JSON.stringify(res.data.user));
    }
    return res.data;
  };

  const register = async (userData) => {
    const res = await authAPI.register(userData);
    if (res.data.success) {
      setToken(res.data.token);
      setUser(res.data.user);
      localStorage.setItem('smarthire_token', res.data.token);
      localStorage.setItem('smarthire_user', JSON.stringify(res.data.user));
    }
    return res.data;
  };

  const demoLogin = async () => {
    // Quick login as recruiter demo user
    try {
      return await login('recruiter@smarthire.ai', 'demo12345');
    } catch (err) {
      // If demo account doesn't exist yet, auto register demo
      const res = await register({
        email: 'recruiter@smarthire.ai',
        password: 'demo12345',
        full_name: 'Alex Vance',
        company: 'Apex AI Ventures',
        role: 'Head of Talent & AI Hiring'
      });
      return res;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('smarthire_token');
    localStorage.removeItem('smarthire_user');
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: Boolean(token), loading, login, register, demoLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
