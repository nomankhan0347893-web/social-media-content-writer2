'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter, usePathname } from 'next/navigation';

export interface User {
  id: string;
  email: string;
  name?: string;
  role: 'FREE' | 'PRO' | 'ADMIN';
  subscription: {
    plan: string;
    status?: string;
    currentPeriodEnd?: string;
  };
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:3001');

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      setToken(storedToken);
      axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
      
      axios.get(`${API_BASE_URL}/api/auth/me`)
        .then(res => {
          setUser(res.data.user);
        })
        .catch(err => {
          console.error('Session expired or error loading profile:', err);
          logout();
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const res = await axios.post(`${API_BASE_URL}/api/auth/login`, { email, password });
      const { token, user } = res.data;
      localStorage.setItem('token', token);
      setToken(token);
      setUser(user);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      router.push('/generator');
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to login');
    }
  };

  const signup = async (email: string, password: string, name: string) => {
    try {
      const res = await axios.post(`${API_BASE_URL}/api/auth/register`, { email, password, name });
      const { token, user } = res.data;
      localStorage.setItem('token', token);
      setToken(token);
      setUser(user);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      router.push('/generator');
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to sign up');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
    router.push('/');
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
  };

  // Auth routing locks
  useEffect(() => {
    const publicPages = ['/', '/login', '/signup'];
    const isPublic = publicPages.includes(pathname);

    if (!loading) {
      if (!user && !isPublic) {
        router.push('/login');
      } else if (user && isPublic && pathname !== '/') {
        router.push('/generator');
      }
    }
  }, [user, loading, pathname]);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, signup, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
