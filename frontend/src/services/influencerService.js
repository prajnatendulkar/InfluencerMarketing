import api from './api';
import { MOCK_INFLUENCERS } from '../constants/mockData';

export const influencerService = {
  async getInfluencers(filters = {}) {
    try {
      const response = await api.get('/influencers', { params: filters });
      return response.data;
    } catch (e) {
      // Offline fallback to mock data
      let filtered = [...MOCK_INFLUENCERS];
      if (filters.search) {
        const q = filters.search.toLowerCase();
        filtered = filtered.filter(
          (i) => i.name.toLowerCase().includes(q) || i.handle.toLowerCase().includes(q) || i.niche.toLowerCase().includes(q)
        );
      }
      if (filters.platform && filters.platform !== 'All') {
        filtered = filtered.filter((i) => i.platform.toLowerCase() === filters.platform.toLowerCase());
      }
      return filtered;
    }
  },

  async getInfluencerById(id) {
    try {
      const response = await api.get(`/influencers/${id}`);
      return response.data;
    } catch (e) {
      return MOCK_INFLUENCERS.find((i) => i.id === id) || MOCK_INFLUENCERS[0];
    }
  },

  async compareInfluencers(ids = []) {
    try {
      const response = await api.post('/influencers/compare', { ids });
      return response.data;
    } catch (e) {
      return MOCK_INFLUENCERS.filter((i) => ids.includes(i.id));
    }
  },
};
