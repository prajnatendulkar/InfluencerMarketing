import api from './api';


export const analyticsService = {
  async getPlatformAnalytics() {
    try {
      const response = await api.get('/analytics/platform');
      return response.data;
    } catch (e) {
      // If API call fails, return empty object
      return {};
    }
  },

  async getAdminStats() {
    try {
      const response = await api.get('/admin/users');
      return response.data;
    } catch (e) {
      // If API call fails, return empty admin stats
      return { users: [], logs: [] };
    }
  },
};
