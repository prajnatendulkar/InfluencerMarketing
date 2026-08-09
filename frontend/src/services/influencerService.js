import api from './api';

export const influencerService = {
  async getInfluencers(filters = {}) {
    try {
      const response = await api.get('/influencers', { params: filters });
      return response.data || response;
    } catch (e) {
      return [];
    }
  },

  async getInfluencerById(id) {
    try {
      const response = await api.get(`/influencers/${id}`);
      return response.data || response;
    } catch (e) {
      return null;
    }
  },

  /**
   * Save creator to MongoDB when user clicks Compare
   */
  async addToCompare(creatorData) {
    try {
      const response = await api.post('/influencers/compare', creatorData);
      return response.data || response;
    } catch (e) {
      throw e;
    }
  },

  /**
   * Get active compared creators (returns Array directly for mapping compatibility)
   */
  async getCompared() {
    try {
      const response = await api.get('/influencers/compare');
      const data = response.data || response;
      if (Array.isArray(data)) return data;
      const items = data.items || data.creators || [];
      if (data.comparison) {
        items.comparison = data.comparison;
      }
      return items;
    } catch (e) {
      return [];
    }
  },

  /**
   * Remove creator from active comparison
   */
  async removeFromCompare(id) {
    try {
      const response = await api.delete(`/influencers/compare/${id}`);
      return response.data || response;
    } catch (e) {
      return null;
    }
  },

  /**
   * Restore creator back to active comparison matrix
   */
  async addBackToCompare(id) {
    try {
      const response = await api.post(`/influencers/compare/${id}/add-back`);
      return response.data || response;
    } catch (e) {
      return null;
    }
  },

  async compareInfluencers(ids = []) {
    try {
      const response = await api.post('/influencers/compare/batch', { ids });
      const data = response.data || response;
      if (Array.isArray(data)) return data;
      const items = data.items || [];
      if (data.comparison) {
        items.comparison = data.comparison;
      }
      return items;
    } catch (e) {
      return [];
    }
  },
};
