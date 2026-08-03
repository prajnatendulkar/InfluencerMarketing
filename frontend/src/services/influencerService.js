import api from './api';


export const influencerService = {
  async getInfluencers(filters = {}) {
    try {
      const response = await api.get('/influencers', { params: filters });
      return response.data;
    } catch (e) {
      // If API call fails, return empty array
      return [];
    }
  },

  async getInfluencerById(id) {
    try {
      const response = await api.get(`/influencers/${id}`);
      return response.data;
    } catch (e) {
      return null;
    }
  },

  async compareInfluencers(ids = []) {
    try {
      const response = await api.post('/influencers/compare', { ids });
      return response.data;
    } catch (e) {
      return [];
    }
  },
};
