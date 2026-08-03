import api from './api';
import { MOCK_CAMPAIGNS, MOCK_DASHBOARD_METRICS } from '../constants/mockData';

export const campaignService = {
  async getDashboardMetrics() {
    try {
      const response = await api.get('/campaigns/metrics');
      return response.data;
    } catch (e) {
      return MOCK_DASHBOARD_METRICS;
    }
  },

  async getCampaigns() {
    try {
      const response = await api.get('/campaigns');
      return response.data;
    } catch (e) {
      return MOCK_CAMPAIGNS;
    }
  },

  async getCampaignById(id) {
    try {
      const response = await api.get(`/campaigns/${id}`);
      return response.data;
    } catch (e) {
      return MOCK_CAMPAIGNS.find((c) => c.id === id) || MOCK_CAMPAIGNS[0];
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
      MOCK_CAMPAIGNS.unshift(newCmp);
      return newCmp;
    }
  },
};
