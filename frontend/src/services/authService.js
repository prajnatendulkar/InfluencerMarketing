import api from './api';

export const authService = {
  async login(email, password) {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  async register(name, email, password, brandName) {
    const response = await api.post('/auth/register', { name, email, password, brandName });
    return response.data;
  },

  async googleAuth(idToken) {
    const response = await api.post('/auth/google', { idToken });
    return response.data;
  },

  async completeProfile(profileData) {
    const response = await api.post('/auth/complete-profile', profileData);
    return response.data;
  },

  async resetPassword(email, newPassword) {
    const response = await api.post('/auth/reset-password', { email, newPassword });
    return response.data;
  },

  async getCurrentUser() {
    const response = await api.get('/auth/me');
    return response.data;
  },

  async refreshToken(refreshToken) {
    const response = await api.post('/auth/refresh-token', { refreshToken });
    return response.data;
  },
};
