import api from './api';

export const campaignService = {
  async getDashboardMetrics() {
    try {
      const response = await api.get('/campaigns/metrics');
      return response?.data || response;
    } catch (e) {
      return {};
    }
  },

  async getCampaigns() {
    try {
      const response = await api.get('/campaigns');
      return response?.data || response || [];
    } catch (e) {
      return [];
    }
  },

  async getCampaignById(id) {
    if (!id || id === 'undefined' || id === 'null') {
      return null;
    }
    try {
      const response = await api.get(`/campaigns/${id}`);
      return response?.data || response;
    } catch (e) {
      if (e.statusCode === 403 || e.status === 403) {
        const err = new Error(e.message || 'Access denied. You do not have permission to view this campaign.');
        err.statusCode = 403;
        throw err;
      }
      return null;
    }
  },

  async createCampaign(data) {
    const response = await api.post('/campaigns', data);
    return response?.data || response;
  },

  async deleteCampaign(id) {
    const response = await api.delete(`/campaigns/${id}`);
    return response?.data || response;
  },
};
