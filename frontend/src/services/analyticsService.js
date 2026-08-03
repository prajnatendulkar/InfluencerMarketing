import api from './api';
import { MOCK_ANALYTICS_DATA, MOCK_ADMIN_USERS, MOCK_AUDIT_LOGS } from '../constants/mockData';

export const analyticsService = {
  async getPlatformAnalytics() {
    try {
      const response = await api.get('/analytics/platform');
      return response.data;
    } catch (e) {
      return MOCK_ANALYTICS_DATA;
    }
  },

  async getAdminStats() {
    try {
      const response = await api.get('/admin/users');
      return response.data;
    } catch (e) {
      return {
        users: MOCK_ADMIN_USERS,
        logs: MOCK_AUDIT_LOGS,
      };
    }
  },
};
