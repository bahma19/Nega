import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

type User = {
  _id?: string;
  email?: string;
  username?: string;
  role?: string;
};

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: { email: string; username: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Try to refresh tokens on mount and populate user if backend returns user info
  useEffect(() => {
    (async () => {
      try {
        // attempt refresh; backend may or may not return user payload
        const refreshed = await api.post('/api/auth/refresh');
        if (refreshed && (refreshed as any).user) {
          setUser((refreshed as any).user);
        } else {
          // try to read profile endpoint if available
          try {
            const profile = await api.get('/api/auth/me');
            if (profile && (profile as any).user) setUser((profile as any).user);
          } catch {
            setUser(null);
          }
        }
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post('/api/auth/login', { email, password });
    if (res && (res as any).user) {
      setUser((res as any).user);
    } else {
      // if backend didn't return user, try profile
      try {
        const profile = await api.get('/api/auth/me');
        if (profile && (profile as any).user) setUser((profile as any).user);
      } catch {
        setUser(null);
      }
    }
  };

  const register = async (payload: { email: string; username: string; password: string }) => {
    const res = await api.post('/api/auth/register', payload);
    if (res && (res as any).user) {
      setUser((res as any).user);
    }
  };

  const logout = async () => {
    try {
      await api.post('/api/auth/logout');
    } catch {
      // ignore
    } finally {
      setUser(null);
    }
  };

  const refresh = async () => {
    try {
      const res = await api.post('/api/auth/refresh');
      if (res && (res as any).user) setUser((res as any).user);
    } catch {
      setUser(null);
      throw new Error('Refresh failed');
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}