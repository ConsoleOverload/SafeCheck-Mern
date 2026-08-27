import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load current user session on mount
  useEffect(() => {
    const initAuth = async () => {
      try {
        const data = await api.auth.me();
        if (data.success && data.user) {
          setCurrentUser(data.user);
        }
      } catch (err) {
        console.log('[AuthContext] No active session found.');
      } finally {
        setLoading(false);
      }
    };
    initAuth();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const data = await api.auth.login({ email, password });
      if (data.success && data.user) {
        setCurrentUser(data.user);
      }
      return data;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password, role) => {
    setLoading(true);
    try {
      const data = await api.auth.register({ name, email, password, role });
      if (data.success && data.user) {
        setCurrentUser(data.user);
      }
      return data;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await api.auth.logout();
    } catch (err) {
      console.error('[AuthContext] Error during logout request:', err);
    } finally {
      setCurrentUser(null);
    }
  };

  const refreshUser = async () => {
    try {
      const data = await api.auth.me();
      if (data.success && data.user) {
        setCurrentUser(data.user);
      }
    } catch (err) {
      setCurrentUser(null);
    }
  };

  const value = {
    currentUser,
    loading,
    login,
    register,
    logout,
    refreshUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
