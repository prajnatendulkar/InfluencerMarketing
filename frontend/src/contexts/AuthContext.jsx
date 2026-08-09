import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext({
  user: null,
  isAuthenticated: false,
  loading: true,
  login: async () => {},
  register: async () => {},
  logout: () => {},
  loginWithGoogleToken: async () => {},
  completeBrandProfile: async () => {},
  updateProfile: async () => {},
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('influxai_token');
      if (token) {
        try {
          const userData = await authService.getCurrentUser();
          setUser(userData);
          localStorage.setItem('influxai_user', JSON.stringify(userData));
        } catch (err) {
          console.warn('[AuthContext] Token verification failed:', err.message);
          localStorage.removeItem('influxai_token');
          localStorage.removeItem('influxai_user');
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const data = await authService.login(email, password);
      setUser(data.user);
      localStorage.setItem('influxai_user', JSON.stringify(data.user));
      localStorage.setItem('influxai_token', data.accessToken);
      setLoading(false);
      return data;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const register = async (name, email, password, brandName) => {
    setLoading(true);
    try {
      const data = await authService.register(name, email, password, brandName);
      setUser(data.user);
      localStorage.setItem('influxai_user', JSON.stringify(data.user));
      localStorage.setItem('influxai_token', data.accessToken);
      setLoading(false);
      return data;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const loginWithGoogleToken = async (idToken) => {
    setLoading(true);
    try {
      const data = await authService.googleAuth(idToken);
      const payload = data?.data || data;
      const userData = payload?.user || data?.user;
      const token = payload?.accessToken || data?.accessToken;

      setUser(userData);
      if (userData) localStorage.setItem('influxai_user', JSON.stringify(userData));
      if (token && token !== 'undefined' && token !== 'null') {
        localStorage.setItem('influxai_token', token);
        console.log('[Auth Dev Log] Token stored on frontend: YES');
      } else {
        console.log('[Auth Dev Log] Token stored on frontend: NO');
      }

      setLoading(false);
      return payload;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const completeBrandProfile = async (profileData) => {
    setLoading(true);
    try {
      const data = await authService.completeProfile(profileData);
      const payload = data?.data || data;
      const userData = payload?.user || data?.user;
      const token = payload?.accessToken || data?.accessToken;

      setUser(userData);
      if (userData) localStorage.setItem('influxai_user', JSON.stringify(userData));
      if (token && token !== 'undefined' && token !== 'null') {
        localStorage.setItem('influxai_token', token);
        console.log('[Auth Dev Log] Token stored on frontend: YES');
      }

      setLoading(false);
      return payload;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('influxai_user');
    localStorage.removeItem('influxai_token');
  };

  const updateProfile = async (updatedFields) => {
    const updated = { ...user, ...updatedFields };
    setUser(updated);
    localStorage.setItem('influxai_user', JSON.stringify(updated));
    return updated;
  };

  const setAuthSession = (userData, token) => {
    setUser(userData);
    if (userData) localStorage.setItem('influxai_user', JSON.stringify(userData));
    if (token && token !== 'undefined' && token !== 'null') {
      localStorage.setItem('influxai_token', token);
      console.log('[Auth Dev Log] Token stored on frontend: YES');
    } else {
      console.log('[Auth Dev Log] Token stored on frontend: NO');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        login,
        register,
        logout,
        loginWithGoogleToken,
        completeBrandProfile,
        updateProfile,
        setAuthSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
