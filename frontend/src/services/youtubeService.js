import api from './api';

export const youtubeService = {
  /**
   * Search YouTube creators via backend API with optional pageToken pagination
   */
  async searchCreators({ query, productDomain = '', niche = '', pageToken = '' }) {
    try {
      const response = await api.get('/social/youtube/search', {
        params: { query, productDomain, niche, pageToken },
      });
      const data = response.data || response;

      if (Array.isArray(data)) {
        return { creators: data, nextPageToken: null };
      }
      return {
        creators: data.creators || data.data || [],
        nextPageToken: data.nextPageToken || null,
        totalCount: data.totalCount || 0,
      };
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
      const data = response.data || response;
      return data.data || data || null;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get YouTube channel videos with stats for Inspector Modal
   */
  async getChannelVideos(channelId, maxResults = 10, channelName = '') {
    try {
      const idParam = channelId || 'search';
      const response = await api.get(`/social/youtube/channel/${idParam}/videos`, {
        params: { maxResults, channelName },
      });
      const data = response.data || response;
      return data.data || data || [];
    } catch (error) {
      console.warn('Could not fetch channel videos:', error.message);
      return [];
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
      const data = response.data || response;
      return data.data || data || { comments: [], nextPageToken: null, commentsDisabled: false };
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get YouTube channel comments with pageToken pagination for Inspector Modal
   */
  async getChannelComments(channelId, pageToken = null, maxResults = 20) {
    try {
      const params = { maxResults };
      if (pageToken) params.pageToken = pageToken;
      const response = await api.get(`/social/youtube/channel/${channelId}/comments`, { params });
      const data = response.data || response;
      return data.data || data || { comments: [], nextPageToken: null, commentsDisabled: false };
    } catch (error) {
      console.warn('Could not fetch channel comments:', error.message);
      return { comments: [], nextPageToken: null, commentsDisabled: true, message: 'Comments unavailable' };
    }
  },

  /**
   * Get YouTube creator recommendations with Product Domain, Niche, Search, and PageToken
   */

  /**
   * Get batch sentiment for multiple YouTube creator channel IDs
   */
  async getBatchSentiment(channelIds = []) {
    if (!channelIds || channelIds.length === 0) return {};
    try {
      const response = await api.post('/social/youtube/sentiment-batch', { channelIds });
      const data = response.data || response;
      return data.data || data || {};
    } catch (error) {
      console.warn('Batch sentiment enrichment error:', error.message);
      return {};
    }
  },

  async getRecommendations({ productDomain = '', niche = '', creatorLocation = '', region = '', search = '', query = '', pageToken = '' } = {}) {
    try {
      const response = await api.get('/social/youtube/recommendations', {
        params: {
          productDomain: productDomain === 'All Domains' ? '' : productDomain,
          niche: niche === 'All Niches' ? '' : niche,
          creatorLocation: creatorLocation === 'Any Location' ? '' : creatorLocation,
          region: region || (creatorLocation === 'Any Location' ? '' : creatorLocation),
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
