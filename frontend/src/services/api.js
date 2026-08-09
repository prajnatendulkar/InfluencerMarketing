import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request Interceptor: Attach JWT Token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('influxai_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Transparent Token Refresh Recovery on 401
api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;

    // Prevent infinite retry loops for auth endpoints
    const isAuthEndpoint =
      originalRequest &&
      originalRequest.url &&
      (originalRequest.url.includes('/auth/login') ||
        originalRequest.url.includes('/auth/refresh-token') ||
        originalRequest.url.includes('/auth/register'));

    if (error.response && error.response.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('influxai_refresh_token');

      if (refreshToken) {
        try {
          const res = await axios.post(`${API_BASE_URL}/auth/refresh-token`, { refreshToken });
          const payload = res.data?.data || res.data;
          const newAccessToken = payload?.accessToken;
          const newRefreshToken = payload?.refreshToken;

          if (newAccessToken) {
            localStorage.setItem('influxai_token', newAccessToken);
            if (newRefreshToken) localStorage.setItem('influxai_refresh_token', newRefreshToken);

            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            return api(originalRequest);
          }
        } catch (refreshErr) {
          console.warn('[API Interceptor] Token refresh failed:', refreshErr.message);
          localStorage.removeItem('influxai_token');
          localStorage.removeItem('influxai_refresh_token');
          localStorage.removeItem('influxai_user');
        }
      } else {
        localStorage.removeItem('influxai_token');
        localStorage.removeItem('influxai_user');
      }
    }

    return Promise.reject(error.response?.data || error.message || 'Server connection failed');
  }
);

export default api;
