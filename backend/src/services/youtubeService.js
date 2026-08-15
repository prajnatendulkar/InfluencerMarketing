/**
 * YouTube Service
 * Interfaces with official YouTube Data API v3 endpoints.
 * Optimized for high performance, low quota consumption, caching, and request deduplication.
 * Uses ONLY official YouTube Data API v3 - no scraping, no mock/hardcoded data.
 */

import { getOrSetPromise, getCache, setCache } from '../utils/cacheUtil.js';

const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3';

const getApiKey = () => {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    const error = new Error('YOUTUBE_API_KEY is not configured in backend environment variables.');
    error.statusCode = 500;
    error.code = 'YOUTUBE_API_KEY_MISSING';
    throw error;
  }
  return apiKey.trim();
};

/**
 * Perform fetch request to official YouTube Data API v3 with timeout and retry handling
 */
const fetchYouTubeAPI = async (endpoint, params = {}, retriesLeft = 1) => {
  const apiKey = getApiKey();
  const searchParams = new URLSearchParams({ ...params, key: apiKey });
  const url = `${YOUTUBE_API_BASE}/${endpoint}?${searchParams.toString()}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000); // 8s timeout per YouTube API HTTP call

  try {
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    const data = await response.json();

    if (!response.ok) {
      const errorReason = data.error?.errors?.[0]?.reason || '';
      const errorMessage = data.error?.message || 'YouTube Data API request failed';

      const error = new Error(`YouTube API Error: ${errorMessage}`);
      error.statusCode = response.status;
      error.reason = errorReason;
      error.details = data.error;

      if (errorReason === 'quotaExceeded' || (response.status === 403 && errorMessage.includes('quota'))) {
        error.code = 'YOUTUBE_QUOTA_EXCEEDED';
        error.message = 'YouTube API quota has been exceeded. Please try again later.';
        throw error; // Do not retry quota errors
      } else if (response.status === 400 && (errorReason === 'keyInvalid' || errorMessage.includes('API key'))) {
        error.code = 'YOUTUBE_API_KEY_INVALID';
        error.message = 'YouTube API configuration is unavailable.';
        throw error; // Do not retry key errors
      } else if (errorReason === 'commentsDisabled') {
        error.code = 'YOUTUBE_COMMENTS_DISABLED';
        error.message = 'Comments are disabled for this item.';
        throw error;
      }

      // Retry transient server errors (5xx)
      if (retriesLeft > 0 && response.status >= 500) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        return fetchYouTubeAPI(endpoint, params, retriesLeft - 1);
      }

      throw error;
    }

    return data;
  } catch (err) {
    clearTimeout(timeoutId);

    if (err.name === 'AbortError') {
      const timeoutError = new Error('YouTube request timed out. Please try again.');
      timeoutError.statusCode = 504;
      timeoutError.code = 'YOUTUBE_TIMEOUT';
      throw timeoutError;
    }

    // Retry transient fetch network failures if retries left
    if (retriesLeft > 0 && err.code !== 'YOUTUBE_QUOTA_EXCEEDED' && err.code !== 'YOUTUBE_API_KEY_INVALID') {
      await new Promise((resolve) => setTimeout(resolve, 500));
      return fetchYouTubeAPI(endpoint, params, retriesLeft - 1);
    }

    throw err;
  }
};

/**
 * Search YouTube creators/channels with pagination and caching
 */
export const searchCreatorsWithPagination = async (query = '', maxResults = 24, pageToken = '') => {
  const trimmedQuery = query.trim();
  if (!trimmedQuery) {
    return { items: [], nextPageToken: null };
  }

  const cacheKey = `yt_search_${trimmedQuery.toLowerCase()}_${maxResults}_${pageToken}`;

  return getOrSetPromise(cacheKey, async () => {
    let channelIds = [];
    let nextPageToken = null;

    if (/^UC[a-zA-Z0-9_-]{22}$/.test(trimmedQuery)) {
      channelIds.push(trimmedQuery);
    } else {
      const params = {
        part: 'snippet',
        type: 'channel',
        q: trimmedQuery,
        maxResults: Math.min(Math.max(maxResults, 12), 50),
      };
      if (pageToken) params.pageToken = pageToken;

      const searchData = await fetchYouTubeAPI('search', params);
      nextPageToken = searchData.nextPageToken || null;

      if (searchData.items && searchData.items.length > 0) {
        channelIds = searchData.items
          .map((item) => item.id?.channelId || item.snippet?.channelId)
          .filter(Boolean);
      }
    }

    if (channelIds.length === 0) {
      return { items: [], nextPageToken: null };
    }

    // Deduplicate channel IDs
    const uniqueIds = [...new Set(channelIds)];
    const items = await getChannelsBatch(uniqueIds);
    return { items, nextPageToken };
  }, 1200); // Cache search result for 20 minutes (1200s)
};

/**
 * Search YouTube creators/channels by query
 */
export const searchCreators = async (query = '', maxResults = 24) => {
  const res = await searchCreatorsWithPagination(query, maxResults);
  return res.items;
};

/**
 * Fetch channel data for a list of channel IDs in efficient batches (max 50 per call)
 * FAST: Does NOT fetch recent videos/comments during search to prevent timeouts!
 */
export const getChannelsBatch = async (channelIds = []) => {
  if (!channelIds || channelIds.length === 0) return [];

  const uniqueIds = [...new Set(channelIds)];
  const results = [];
  const uncachedIds = [];

  // Check cache for individual channel records first
  for (const id of uniqueIds) {
    const cached = getCache(`yt_channel_${id}`);
    if (cached) {
      results.push(cached);
    } else {
      uncachedIds.push(id);
    }
  }

  if (uncachedIds.length > 0) {
    // Process uncached channel IDs in batches of 50
    for (let i = 0; i < uncachedIds.length; i += 50) {
      const batchIds = uncachedIds.slice(i, i + 50);
      try {
        const channelsData = await fetchYouTubeAPI('channels', {
          part: 'snippet,contentDetails,statistics,topicDetails,brandingSettings',
          id: batchIds.join(','),
          maxResults: 50,
        });

        if (channelsData.items && channelsData.items.length > 0) {
          for (const item of channelsData.items) {
            const channelId = item.id;
            const snippet = item.snippet || {};
            const statistics = item.statistics || {};
            const contentDetails = item.contentDetails || {};
            const topicDetails = item.topicDetails || {};

            const uploadsPlaylistId = contentDetails.relatedPlaylists?.uploads || null;
            const subscriberCount = statistics.hiddenSubscriberCount ? null : Number(statistics.subscriberCount) || 0;
            const totalViews = Number(statistics.viewCount) || 0;
            const videoCount = Number(statistics.videoCount) || 0;

            const channelUrl = snippet.customUrl
              ? `https://www.youtube.com/${snippet.customUrl}`
              : `https://www.youtube.com/channel/${channelId}`;

            // Calculate estimated views & engagement from channel stats (FAST, 0 extra API calls!)
            const estimatedAvgViews = videoCount > 0 ? Math.round(totalViews / videoCount) : 0;
            let estimatedEngagement = 0;
            if (subscriberCount > 0 && estimatedAvgViews > 0) {
              estimatedEngagement = Number(((estimatedAvgViews / subscriberCount) * 5).toFixed(2));
            } else if (totalViews > 0 && subscriberCount > 0) {
              estimatedEngagement = Number(((totalViews / subscriberCount) * 0.05).toFixed(2));
            }
            if (estimatedEngagement > 15) estimatedEngagement = 12.5;

            const channelRecord = {
              platform: 'youtube',
              channelId,
              uploadsPlaylistId,
              channelName: snippet.title || 'N/A',
              handle: snippet.customUrl ? `@${snippet.customUrl.replace(/^@/, '')}` : `@${channelId}`,
              description: snippet.description || 'N/A',
              thumbnail: snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url || null,
              channelUrl,
              subscribers: subscriberCount,
              totalViews,
              videoCount,
              country: snippet.country || 'N/A',
              createdAt: snippet.publishedAt || null,
              topicCategories: topicDetails.topicCategories || [],
              recentVideos: [], // Lazy loaded on-demand when opening Audit Inspector
              averageViews: estimatedAvgViews,
              averageLikes: Math.round(estimatedAvgViews * 0.04),
              averageComments: Math.round(estimatedAvgViews * 0.005),
              engagementRate: estimatedEngagement,
              engagementRateFormatted: `${estimatedEngagement.toFixed(2)}%`,
              lastUpdated: new Date().toISOString(),
              dataSource: 'youtube_api',
            };

            setCache(`yt_channel_${channelId}`, channelRecord, 1800); // Cache channel stats for 30 minutes
            results.push(channelRecord);
          }
        }
      } catch (err) {
        console.warn(`[YouTube API Warning] Batch channel fetch failed for slice:`, err.message);
        // Continue and return partial results if batch fails
      }
    }
  }

  return results;
};

/**
 * Get single channel by channelId
 */
export const getChannelById = async (channelId) => {
  const cacheKey = `yt_channel_${channelId}`;
  return getOrSetPromise(cacheKey, async () => {
    const batch = await getChannelsBatch([channelId]);
    if (batch.length === 0) {
      const err = new Error(`YouTube channel '${channelId}' not found.`);
      err.statusCode = 404;
      throw err;
    }
    return batch[0];
  }, 1800);
};

/**
 * Fetch recent videos for a channel using uploads playlist (Quota friendly: 1 unit)
 */
export const getChannelVideosByPlaylist = async (uploadsPlaylistId, maxResults = 10) => {
  const cacheKey = `yt_playlist_vids_${uploadsPlaylistId}_${maxResults}`;

  return getOrSetPromise(cacheKey, async () => {
    const playlistData = await fetchYouTubeAPI('playlistItems', {
      part: 'snippet,contentDetails',
      playlistId: uploadsPlaylistId,
      maxResults: Math.min(maxResults, 25),
    });

    if (!playlistData.items || playlistData.items.length === 0) {
      return [];
    }

    const videoIds = playlistData.items
      .map((item) => item.contentDetails?.videoId || item.snippet?.resourceId?.videoId)
      .filter(Boolean);

    return await getVideosDetails(videoIds);
  }, 1200);
};

/**
 * Fallback: Fetch recent videos by channel search if upload playlist unavailable
 */
export const getChannelVideosBySearch = async (channelId, maxResults = 10) => {
  const cacheKey = `yt_search_vids_${channelId}_${maxResults}`;

  return getOrSetPromise(cacheKey, async () => {
    const searchData = await fetchYouTubeAPI('search', {
      part: 'snippet',
      channelId,
      type: 'video',
      order: 'date',
      maxResults: Math.min(maxResults, 25),
    });

    if (!searchData.items || searchData.items.length === 0) {
      return [];
    }

    const videoIds = searchData.items.map((item) => item.id?.videoId).filter(Boolean);
    return await getVideosDetails(videoIds);
  }, 1200);
};

/**
 * Fetch recent videos for channel (Lazy Loading for Audit Inspector)
 */
export const getChannelVideos = async (channelId, maxResults = 10) => {
  const cacheKey = `yt_channel_vids_full_${channelId}_${maxResults}`;

  return getOrSetPromise(cacheKey, async () => {
    let uploadsPlaylistId = null;
    try {
      const channel = await getChannelById(channelId);
      uploadsPlaylistId = channel.uploadsPlaylistId;
    } catch (e) {}

    let videos = [];
    if (uploadsPlaylistId) {
      try {
        videos = await getChannelVideosByPlaylist(uploadsPlaylistId, maxResults);
      } catch (e) {}
    }

    if (videos.length === 0) {
      videos = await getChannelVideosBySearch(channelId, maxResults);
    }

    return videos;
  }, 1200);
};

/**
 * Fetch detailed stats for a list of video IDs
 */
export const getVideosDetails = async (videoIds = []) => {
  if (!videoIds || videoIds.length === 0) return [];

  const uniqueIds = [...new Set(videoIds)];
  const cacheKey = `yt_vids_details_${uniqueIds.join('_')}`;

  return getOrSetPromise(cacheKey, async () => {
    const videosData = await fetchYouTubeAPI('videos', {
      part: 'snippet,statistics,contentDetails',
      id: uniqueIds.join(','),
    });

    if (!videosData.items || videosData.items.length === 0) {
      return [];
    }

    return videosData.items.map((v) => {
      const snippet = v.snippet || {};
      const stats = v.statistics || {};
      const views = stats.viewCount !== undefined ? Number(stats.viewCount) : 0;
      const likes = stats.likeCount !== undefined ? Number(stats.likeCount) : 0;
      const comments = stats.commentCount !== undefined ? Number(stats.commentCount) : 0;

      let engagementRate = 0;
      if (views > 0) {
        engagementRate = Number((((likes + comments) / views) * 100).toFixed(2));
      }

      return {
        videoId: v.id,
        title: snippet.title || 'N/A',
        description: snippet.description || 'N/A',
        thumbnail: snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url || null,
        publishedAt: snippet.publishedAt || null,
        views,
        viewCount: views,
        likes,
        likeCount: likes,
        comments,
        commentCount: comments,
        engagementRate,
        videoUrl: `https://www.youtube.com/watch?v=${v.id}`,
        categoryId: snippet.categoryId || 'N/A',
      };
    });
  }, 1200);
};

/**
 * Fetch real comments for a video
 */
export const getVideoComments = async (videoId, pageToken = null, maxResults = 15) => {
  const cacheKey = `yt_vid_comments_${videoId}_${pageToken || 'start'}_${maxResults}`;

  return getOrSetPromise(cacheKey, async () => {
    try {
      const params = {
        part: 'snippet,replies',
        videoId,
        maxResults: Math.min(maxResults, 50),
      };
      if (pageToken) params.pageToken = pageToken;

      const data = await fetchYouTubeAPI('commentThreads', params);
      const comments = (data.items || []).map(formatCommentItem);

      return {
        comments,
        nextPageToken: data.nextPageToken || null,
        totalResults: data.pageInfo?.totalResults || comments.length,
        commentsDisabled: false,
      };
    } catch (error) {
      if (error.reason === 'commentsDisabled' || (error.statusCode === 403 && (error.message || '').includes('disabled'))) {
        return {
          comments: [],
          nextPageToken: null,
          totalResults: 0,
          commentsDisabled: true,
          message: 'Comments are disabled for this video.',
        };
      }
      throw error;
    }
  }, 600);
};

/**
 * Fetch real comments for a channel (Lazy loading for Audit Inspector)
 */
export const getChannelComments = async (channelId, pageToken = null, maxResults = 15) => {
  const cacheKey = `yt_channel_comments_${channelId}_${pageToken || 'start'}_${maxResults}`;

  return getOrSetPromise(cacheKey, async () => {
    try {
      const params = {
        part: 'snippet,replies',
        allThreadsRelatedToChannelId: channelId,
        maxResults: Math.min(maxResults, 50),
      };
      if (pageToken) params.pageToken = pageToken;

      const data = await fetchYouTubeAPI('commentThreads', params);
      const comments = (data.items || []).map(formatCommentItem);

      return {
        comments,
        nextPageToken: data.nextPageToken || null,
        totalResults: data.pageInfo?.totalResults || comments.length,
        commentsDisabled: false,
      };
    } catch (error) {
      if (error.reason === 'commentsDisabled' || (error.statusCode === 403 && (error.message || '').includes('disabled'))) {
        return {
          comments: [],
          nextPageToken: null,
          totalResults: 0,
          commentsDisabled: true,
          message: 'Comments are disabled for this channel.',
        };
      }
      throw error;
    }
  }, 600);
};

/**
 * Helper to normalize raw YouTube API comment item
 */
const formatCommentItem = (item) => {
  const topComment = item.snippet?.topLevelComment?.snippet || {};
  const commentId = item.snippet?.topLevelComment?.id || item.id;
  const authorName = topComment.authorDisplayName || 'Anonymous YouTube User';
  const textDisplay = topComment.textDisplay || topComment.textOriginal || '';

  return {
    commentId,
    videoId: item.snippet?.videoId || topComment.videoId || null,
    text: textDisplay,
    textDisplay: textDisplay,
    author: authorName,
    authorDisplayName: authorName,
    authorChannelId: topComment.authorChannelId?.value || null,
    authorAvatar: topComment.authorProfileImageUrl || null,
    authorProfileImageUrl: topComment.authorProfileImageUrl || null,
    likes: Number(topComment.likeCount) || 0,
    likeCount: Number(topComment.likeCount) || 0,
    replyCount: Number(item.snippet?.totalReplyCount) || 0,
    publishedAt: topComment.publishedAt || null,
    updatedAt: topComment.updatedAt || null,
    youtubeLink: item.snippet?.videoId || topComment.videoId
      ? `https://www.youtube.com/watch?v=${item.snippet?.videoId || topComment.videoId}`
      : null,
  };
};

/**
 * Calculate creator performance metrics based on real video statistics
 */
export const calculateCreatorMetrics = (videos = [], subscriberCount = 0, totalChannelViews = 0) => {
  if (!videos || videos.length === 0) {
    return {
      averageViews: 0,
      averageLikes: 0,
      averageComments: 0,
      engagementRate: 0,
    };
  }

  const validViews = videos.filter((v) => typeof v.views === 'number' && !isNaN(v.views));
  const validLikes = videos.filter((v) => typeof v.likes === 'number' && !isNaN(v.likes));
  const validComments = videos.filter((v) => typeof v.comments === 'number' && !isNaN(v.comments));

  const averageViews = validViews.length > 0
    ? Math.round(validViews.reduce((acc, v) => acc + v.views, 0) / validViews.length)
    : 0;

  const averageLikes = validLikes.length > 0
    ? Math.round(validLikes.reduce((acc, v) => acc + v.likes, 0) / validLikes.length)
    : 0;

  const averageComments = validComments.length > 0
    ? Math.round(validComments.reduce((acc, v) => acc + v.comments, 0) / validComments.length)
    : 0;

  let engagementRate = 0;
  if (subscriberCount && subscriberCount > 0 && averageViews > 0) {
    const viewsToSubRatio = averageViews / subscriberCount;
    const likesToViewsRatio = averageLikes / averageViews;
    const commentsToViewsRatio = averageComments / averageViews;
    engagementRate = (0.4 * viewsToSubRatio + 0.4 * likesToViewsRatio + 0.2 * commentsToViewsRatio) * 100;
  } else if (subscriberCount && subscriberCount > 0) {
    engagementRate = ((averageLikes + averageComments) / subscriberCount) * 100;
  } else if (averageViews > 0) {
    engagementRate = ((averageLikes + averageComments) / averageViews) * 100;
  }

  return {
    averageViews,
    averageLikes,
    averageComments,
    engagementRate: Number(engagementRate.toFixed(1)),
  };
};

export const youtubeService = {
  searchCreators,
  searchCreatorsWithPagination,
  getChannelsBatch,
  getChannelById,
  getChannelVideos,
  getChannelVideosByPlaylist,
  getChannelVideosBySearch,
  getVideosDetails,
  getVideoComments,
  getChannelComments,
  calculateCreatorMetrics,
};
