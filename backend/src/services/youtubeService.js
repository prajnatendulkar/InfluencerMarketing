/**
 * YouTube Service
 * Interfaces with official YouTube Data API v3 endpoints.
 * Handles channel lookup, creator metrics calculation, video stats, and comment threads.
 * Uses ONLY official YouTube Data API v3 - no scraping, no unofficial APIs, no fake data.
 */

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
 * Perform native fetch request to official YouTube Data API v3
 */
const fetchYouTubeAPI = async (endpoint, params = {}) => {
  const apiKey = getApiKey();
  const searchParams = new URLSearchParams({ ...params, key: apiKey });
  const url = `${YOUTUBE_API_BASE}/${endpoint}?${searchParams.toString()}`;

  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok) {
    const errorReason = data.error?.errors?.[0]?.reason || '';
    const errorMessage = data.error?.message || 'YouTube Data API request failed';

    const error = new Error(`YouTube API Error: ${errorMessage}`);
    error.statusCode = response.status;
    error.reason = errorReason;
    error.details = data.error;

    if (errorReason === 'quotaExceeded' || response.status === 403 && errorMessage.includes('quota')) {
      error.code = 'YOUTUBE_QUOTA_EXCEEDED';
      error.message = 'YouTube API daily quota limit exceeded. Please check your Google Cloud Console quota limits.';
    } else if (errorReason === 'commentsDisabled') {
      error.code = 'YOUTUBE_COMMENTS_DISABLED';
      error.message = 'Comments are disabled for this item.';
    }

    throw error;
  }

  return data;
};

export const searchCreatorsWithPagination = async (query = '', maxResults = 10, pageToken = '') => {
  const trimmedQuery = query.trim();
  if (!trimmedQuery) {
    return { items: [], nextPageToken: null };
  }

  let channelIds = [];
  let nextPageToken = null;

  if (/^UC[a-zA-Z0-9_-]{22}$/.test(trimmedQuery)) {
    channelIds.push(trimmedQuery);
  } else {
    const params = {
      part: 'snippet',
      type: 'channel',
      q: trimmedQuery,
      maxResults: Math.min(maxResults, 25),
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

  const items = await getChannelsBatch(channelIds);
  return { items, nextPageToken };
};

/**
 * Search YouTube creators/channels by query (name, handle, or keyword)
 */
export const searchCreators = async (query = '', maxResults = 10) => {
  const res = await searchCreatorsWithPagination(query, maxResults);
  return res.items;
};

/**
 * Fetch detailed channel data for a list of channel IDs
 */
export const getChannelsBatch = async (channelIds = []) => {
  if (!channelIds || channelIds.length === 0) return [];

  const uniqueIds = [...new Set(channelIds)];
  const channelsData = await fetchYouTubeAPI('channels', {
    part: 'snippet,contentDetails,statistics,topicDetails,brandingSettings',
    id: uniqueIds.join(','),
    maxResults: 50,
  });

  if (!channelsData.items || channelsData.items.length === 0) {
    return [];
  }

  const results = [];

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

    // Fetch recent videos to compute calculated metrics
    let recentVideos = [];
    let metrics = {
      averageViews: 0,
      averageLikes: 0,
      averageComments: 0,
      engagementRate: 0,
    };

    try {
      if (uploadsPlaylistId) {
        recentVideos = await getChannelVideosByPlaylist(uploadsPlaylistId, 10);
      } else {
        recentVideos = await getChannelVideosBySearch(channelId, 10);
      }
      metrics = calculateCreatorMetrics(recentVideos, subscriberCount, totalViews);
    } catch (e) {
      // Continue even if video stats fetch fails
    }

    const channelUrl = snippet.customUrl
      ? `https://www.youtube.com/${snippet.customUrl}`
      : `https://www.youtube.com/channel/${channelId}`;

    results.push({
      platform: 'youtube',
      channelId,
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
      recentVideos,
      averageViews: metrics.averageViews,
      averageLikes: metrics.averageLikes,
      averageComments: metrics.averageComments,
      engagementRate: metrics.engagementRate,
      engagementRateFormatted: `${metrics.engagementRate.toFixed(2)}%`,
      lastUpdated: new Date().toISOString(),
      dataSource: 'youtube_api',
    });
  }

  return results;
};

/**
 * Get single channel by channelId
 */
export const getChannelById = async (channelId) => {
  const batch = await getChannelsBatch([channelId]);
  if (batch.length === 0) {
    const err = new Error(`YouTube channel '${channelId}' not found.`);
    err.statusCode = 404;
    throw err;
  }
  return batch[0];
};

/**
 * Fetch recent videos for a channel using uploads playlist (Quota friendly: 1 unit)
 */
export const getChannelVideosByPlaylist = async (uploadsPlaylistId, maxResults = 10) => {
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
};

/**
 * Fallback: Fetch recent videos by channel search if upload playlist unavailable
 */
export const getChannelVideosBySearch = async (channelId, maxResults = 10) => {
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
};

/**
 * Fetch detailed stats for a list of video IDs
 */
export const getVideosDetails = async (videoIds = []) => {
  if (!videoIds || videoIds.length === 0) return [];

  const uniqueIds = [...new Set(videoIds)];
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

    return {
      videoId: v.id,
      title: snippet.title || 'N/A',
      description: snippet.description || 'N/A',
      thumbnail: snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url || null,
      publishedAt: snippet.publishedAt || null,
      views: stats.viewCount !== undefined ? Number(stats.viewCount) : null,
      likes: stats.likeCount !== undefined ? Number(stats.likeCount) : null,
      comments: stats.commentCount !== undefined ? Number(stats.commentCount) : null,
      categoryId: snippet.categoryId || 'N/A',
    };
  });
};

/**
 * Fetch real comments for a video
 */
export const getVideoComments = async (videoId, pageToken = null, maxResults = 20) => {
  try {
    const params = {
      part: 'snippet,replies',
      videoId,
      maxResults: Math.min(maxResults, 100),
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
    if (error.reason === 'commentsDisabled' || error.statusCode === 403 && (error.message || '').includes('disabled')) {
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
};

/**
 * Fetch real comments for a channel
 */
export const getChannelComments = async (channelId, pageToken = null, maxResults = 20) => {
  try {
    const params = {
      part: 'snippet,replies',
      allThreadsRelatedToChannelId: channelId,
      maxResults: Math.min(maxResults, 100),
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
    if (error.reason === 'commentsDisabled' || error.statusCode === 403 && (error.message || '').includes('disabled')) {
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
};

/**
 * Helper to normalize raw YouTube API comment item
 */
const formatCommentItem = (item) => {
  const topComment = item.snippet?.topLevelComment?.snippet || {};
  const commentId = item.snippet?.topLevelComment?.id || item.id;

  return {
    commentId,
    videoId: item.snippet?.videoId || topComment.videoId || null,
    text: topComment.textDisplay || topComment.textOriginal || '',
    author: topComment.authorDisplayName || 'Anonymous',
    authorChannelId: topComment.authorChannelId?.value || null,
    authorAvatar: topComment.authorProfileImageUrl || null,
    likes: Number(topComment.likeCount) || 0,
    replyCount: Number(item.snippet?.totalReplyCount) || 0,
    publishedAt: topComment.publishedAt || null,
    updatedAt: topComment.updatedAt || null,
  };
};

/**
 * Calculate creator performance metrics based on real video statistics
 * Documented Formula:
 * 1. averageViews = sum(views) / valid_videos_count
 * 2. averageLikes = sum(likes) / valid_likes_count
 * 3. averageComments = sum(comments) / valid_comments_count
 * 4. engagementRate (%) = ((averageLikes + averageComments) / subscribers) * 100
 *    (Fallback if subscribers count is unavailable/0: ((averageLikes + averageComments) / averageViews) * 100)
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
  if (subscriberCount && subscriberCount > 0) {
    engagementRate = ((averageLikes + averageComments) / subscriberCount) * 100;
  } else if (averageViews > 0) {
    engagementRate = ((averageLikes + averageComments) / averageViews) * 100;
  }

  return {
    averageViews,
    averageLikes,
    averageComments,
    engagementRate: Number(engagementRate.toFixed(2)),
  };
};

export const youtubeService = {
  searchCreators,
  searchCreatorsWithPagination,
  getChannelsBatch,
  getChannelById,
  getChannelVideosByPlaylist,
  getChannelVideosBySearch,
  getVideosDetails,
  getVideoComments,
  getChannelComments,
  calculateCreatorMetrics,
};
