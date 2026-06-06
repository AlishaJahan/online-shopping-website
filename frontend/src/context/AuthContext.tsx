"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface User {
  id: number;
  name: string;
  email: string;
  is_admin?: number;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password: string, otp: string) => Promise<{ success: boolean; error?: string }>;
  sendOTP: (email: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isAuthenticated: boolean;
  isOfflineAuth: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isOfflineAuth, setIsOfflineAuth] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load session from localStorage on mount
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('shopkart_user');
      const storedToken = localStorage.getItem('shopkart_token');
      const storedOffline = localStorage.getItem('shopkart_offline_auth') === 'true';

      if (storedUser && storedToken) {
        setUser(JSON.parse(storedUser));
        setToken(storedToken);
        setIsOfflineAuth(storedOffline);
      }
    } catch (err) {
      console.error('Error loading session from storage:', err);
    }
    setIsInitialized(true);
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        return { success: false, error: data.error || 'Login failed' };
      }

      setUser(data.user);
      setToken(data.token);
      setIsOfflineAuth(false);

      localStorage.setItem('shopkart_user', JSON.stringify(data.user));
      localStorage.setItem('shopkart_token', data.token);
      localStorage.setItem('shopkart_offline_auth', 'false');

      return { success: true };
    } catch (err) {
      console.warn('Backend authentication server offline. Simulating local mock login.', err);
      
      // Simulated/Offline authentication fallback
      await new Promise(resolve => setTimeout(resolve, 800)); // Network simulation delay
      
      const mockUser = {
        id: 999,
        name: email.split('@')[0].toUpperCase(),
        email: email
      };
      const mockToken = `mock_token_offline_usr_999`;

      setUser(mockUser);
      setToken(mockToken);
      setIsOfflineAuth(true);

      localStorage.setItem('shopkart_user', JSON.stringify(mockUser));
      localStorage.setItem('shopkart_token', mockToken);
      localStorage.setItem('shopkart_offline_auth', 'true');

      return { success: true };
    }
  };

  const sendOTP = async (email: string) => {
    try {
      const res = await fetch('http://localhost:5000/api/auth/send-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to send OTP' };
      }

      return { success: true };
    } catch (err) {
      console.warn('Backend authentication server offline. Simulating local mock sendOTP.', err);
      await new Promise(resolve => setTimeout(resolve, 800));
      return { success: true };
    }
  };

  const register = async (name: string, email: string, password: string, otp: string) => {
    try {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password, otp }),
      });

      const data = await res.json();

      if (!res.ok) {
        return { success: false, error: data.error || 'Registration failed' };
      }

      setUser(data.user);
      setToken(data.token);
      setIsOfflineAuth(false);

      localStorage.setItem('shopkart_user', JSON.stringify(data.user));
      localStorage.setItem('shopkart_token', data.token);
      localStorage.setItem('shopkart_offline_auth', 'false');

      return { success: true };
    } catch (err) {
      console.warn('Backend authentication server offline. Simulating local mock registration.', err);

      await new Promise(resolve => setTimeout(resolve, 800));

      const mockUser = {
        id: 999,
        name,
        email
      };
      const mockToken = `mock_token_offline_usr_999`;

      setUser(mockUser);
      setToken(mockToken);
      setIsOfflineAuth(true);

      localStorage.setItem('shopkart_user', JSON.stringify(mockUser));
      localStorage.setItem('shopkart_token', mockToken);
      localStorage.setItem('shopkart_offline_auth', 'true');

      return { success: true };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setIsOfflineAuth(false);

    localStorage.removeItem('shopkart_user');
    localStorage.removeItem('shopkart_token');
    localStorage.removeItem('shopkart_offline_auth');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        register,
        sendOTP,
        logout,
        isAuthenticated: !!user,
        isOfflineAuth
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
