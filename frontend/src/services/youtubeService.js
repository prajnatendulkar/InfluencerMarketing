import api from './api';

export const youtubeService = {
  /**
   * Search YouTube creators via backend API
   */
  async searchCreators({ query, productDomain = '', niche = '' }) {
    try {
      const response = await api.get('/social/youtube/search', {
        params: { query, productDomain, niche },
      });
      const data = response.data || response;
      return Array.isArray(data) ? data : (data.creators || []);
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get single YouTube channel details
   */
  async getChannelDetails(channelId, productDomain = '', niche = '') {
    try {
      const response = await api.get(`/social/youtube/channel/${channelId}`, {
        params: { productDomain, niche },
      });
      return response.data || null;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get YouTube channel videos with stats
   */
  async getChannelVideos(channelId, maxResults = 10) {
    try {
      const response = await api.get(`/social/youtube/channel/${channelId}/videos`, {
        params: { maxResults },
      });
      return response.data || [];
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get YouTube video comments with pageToken pagination
   */
  async getVideoComments(videoId, pageToken = null, maxResults = 20) {
    try {
      const params = { maxResults };
      if (pageToken) params.pageToken = pageToken;
      const response = await api.get(`/social/youtube/video/${videoId}/comments`, { params });
      return response.data || { comments: [], nextPageToken: null, commentsDisabled: false };
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get YouTube channel comments with pageToken pagination
   */
  async getChannelComments(channelId, pageToken = null, maxResults = 20) {
    try {
      const params = { maxResults };
      if (pageToken) params.pageToken = pageToken;
      const response = await api.get(`/social/youtube/channel/${channelId}/comments`, { params });
      return response.data || { comments: [], nextPageToken: null, commentsDisabled: false };
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get YouTube creator recommendations with Product Domain, Niche, Search, and PageToken
   */
  async getRecommendations({ productDomain = '', niche = '', search = '', query = '', pageToken = '' } = {}) {
    try {
      const response = await api.get('/social/youtube/recommendations', {
        params: {
          productDomain: productDomain === 'All Domains' ? '' : productDomain,
          niche: niche === 'All Niches' ? '' : niche,
          search: search || query,
          pageToken,
        },
      });
      const data = response.data || response;
      if (Array.isArray(data)) {
        return { creators: data, nextPageToken: null };
      }
      return {
        creators: data.creators || [],
        nextPageToken: data.nextPageToken || null,
        totalCount: data.totalCount || 0,
      };
    } catch (error) {
      throw error;
    }
  },
};

export default youtubeService;
