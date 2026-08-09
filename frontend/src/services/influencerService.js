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
   * Save creator to MongoDB when user clicks Compare (Requirement 1 & 2)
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
   * Get all active compared creators stored in MongoDB (Requirement 3)
   */
  async getCompared() {
    try {
      const response = await api.get('/influencers/compare');
      const data = response.data || response;
      return Array.isArray(data) ? data : (data.creators || []);
    } catch (e) {
      return [];
    }
  },

  /**
   * Remove creator from comparison matrix in MongoDB (Requirement 4)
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
      return response.data || response;
    } catch (e) {
      return [];
    }
  },
};
