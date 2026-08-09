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
  setAuthSession: () => {},
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('influxai_token');
      const refreshToken = localStorage.getItem('influxai_refresh_token');
      const cachedUser = localStorage.getItem('influxai_user');

      if (token) {
        // Step 1: Immediately restore cached user to prevent page flickering / premature redirect
        if (cachedUser) {
          try {
            setUser(JSON.parse(cachedUser));
          } catch (e) {}
        }

        // Step 2: Validate token with backend /auth/me
        try {
          const userData = await authService.getCurrentUser();
          if (userData) {
            setUser(userData);
            localStorage.setItem('influxai_user', JSON.stringify(userData));
          }
        } catch (err) {
          console.warn('[AuthContext] Token verification failed:', err.message);

          // Step 3: Attempt refresh token if available before logging out
          if (refreshToken) {
            try {
              const refreshData = await authService.refreshToken(refreshToken);
              const refreshedUser = refreshData?.user || refreshData;
              const newAccessToken = refreshData?.accessToken;
              const newRefreshToken = refreshData?.refreshToken;

              if (refreshedUser && newAccessToken) {
                setUser(refreshedUser);
                localStorage.setItem('influxai_user', JSON.stringify(refreshedUser));
                localStorage.setItem('influxai_token', newAccessToken);
                if (newRefreshToken) localStorage.setItem('influxai_refresh_token', newRefreshToken);
              }
            } catch (refreshErr) {
              console.warn('[AuthContext] Refresh token expired:', refreshErr.message);
              localStorage.removeItem('influxai_token');
              localStorage.removeItem('influxai_refresh_token');
              localStorage.removeItem('influxai_user');
              setUser(null);
            }
          } else {
            // Only clear session if token is truly rejected (401)
            const isUnauthenticated =
              err.statusCode === 401 ||
              err.status === 401 ||
              (err.message && err.message.toLowerCase().includes('unauthorized'));

            if (isUnauthenticated) {
              localStorage.removeItem('influxai_token');
              localStorage.removeItem('influxai_refresh_token');
              localStorage.removeItem('influxai_user');
              setUser(null);
            }
          }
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
      if (data.accessToken) localStorage.setItem('influxai_token', data.accessToken);
      if (data.refreshToken) localStorage.setItem('influxai_refresh_token', data.refreshToken);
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
      if (data.accessToken) localStorage.setItem('influxai_token', data.accessToken);
      if (data.refreshToken) localStorage.setItem('influxai_refresh_token', data.refreshToken);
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
      const accessToken = payload?.accessToken || data?.accessToken;
      const refreshToken = payload?.refreshToken || data?.refreshToken;

      setUser(userData);
      if (userData) localStorage.setItem('influxai_user', JSON.stringify(userData));
      if (accessToken && accessToken !== 'undefined' && accessToken !== 'null') {
        localStorage.setItem('influxai_token', accessToken);
      }
      if (refreshToken && refreshToken !== 'undefined' && refreshToken !== 'null') {
        localStorage.setItem('influxai_refresh_token', refreshToken);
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
      const accessToken = payload?.accessToken || data?.accessToken;
      const refreshToken = payload?.refreshToken || data?.refreshToken;

      setUser(userData);
      if (userData) localStorage.setItem('influxai_user', JSON.stringify(userData));
      if (accessToken && accessToken !== 'undefined' && accessToken !== 'null') {
        localStorage.setItem('influxai_token', accessToken);
      }
      if (refreshToken && refreshToken !== 'undefined' && refreshToken !== 'null') {
        localStorage.setItem('influxai_refresh_token', refreshToken);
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
    localStorage.removeItem('influxai_refresh_token');
  };

  const updateProfile = async (updatedFields) => {
    const updated = { ...user, ...updatedFields };
    setUser(updated);
    localStorage.setItem('influxai_user', JSON.stringify(updated));
    return updated;
  };

  const setAuthSession = (userData, accessToken, refreshToken) => {
    setUser(userData);
    if (userData) localStorage.setItem('influxai_user', JSON.stringify(userData));
    if (accessToken && accessToken !== 'undefined' && accessToken !== 'null') {
      localStorage.setItem('influxai_token', accessToken);
    }
    if (refreshToken && refreshToken !== 'undefined' && refreshToken !== 'null') {
      localStorage.setItem('influxai_refresh_token', refreshToken);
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
