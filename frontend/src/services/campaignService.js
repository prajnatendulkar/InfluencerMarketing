import api from './api';


export const campaignService = {
  async getDashboardMetrics() {
    try {
      const response = await api.get('/campaigns/metrics');
      return response.data;
    } catch (e) {
      // If API call fails, return empty object
      return {};
    }
  },

  async getCampaigns() {
    try {
      const response = await api.get('/campaigns');
      return response.data;
    } catch (e) {
      // If API call fails, return empty array
      return [];
    }
  },

  async getCampaignById(id) {
    try {
      const response = await api.get(`/campaigns/${id}`);
      return response.data;
    } catch (e) {
      // If API call fails, return null
      return null;
    }
  },

  async createCampaign(data) {
    try {
      const response = await api.post('/campaigns', data);
      return response.data;
    } catch (e) {
      const newCmp = {
        id: `cmp_${Date.now()}`,
        name: data.name || 'New AI Campaign',
        status: 'active',
        budget: data.budget || 20000,
        spent: 0,
        reach: '0M',
        impressions: '0M',
        conversions: 0,
        roi: '1.0x',
        startDate: new Date().toISOString().split('T')[0],
        endDate: '2025-12-31',
        creatorsCount: data.selectedCreators?.length || 5,
        progress: 10,
      };
      // If API call fails, propagate error or return null
      return null;
    }
  },
};
