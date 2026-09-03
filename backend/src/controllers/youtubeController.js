import { youtubeService } from '../services/youtubeService.js';
import { predictEngagementRate } from '../services/pythonAIService.js';
import { youtubeNicheService } from '../services/youtubeNicheService.js';
import { analyzeCommentsBatch } from '../services/pythonAIService.js';
import { Influencer } from '../models/Influencer.js';
import { ApiResponse, ApiError } from '../utils/apiError.js';
import { countryToRegion } from '../utils/geoMapper.js';

/**
 * Helper to compute authenticity score and sentiment analysis from YouTube comments using DistilBERT via Python service
 */
export const computeCreatorSentimentAndAuthenticity = async (channelId) => {
  if (!channelId) return null;
  try {
    const commentsRes = await youtubeService.getChannelComments(channelId, null, 25);
    if (commentsRes && !commentsRes.commentsDisabled && commentsRes.comments && commentsRes.comments.length > 0) {
      const commentTexts = commentsRes.comments
        .map((c) => c.text || c.textDisplay)
        .filter((t) => typeof t === 'string' && t.trim().length > 0);

      if (commentTexts.length > 0) {
        const sentimentResult = await analyzeCommentsBatch(commentTexts);
        if (sentimentResult) {
          return {
            authenticityScore: typeof sentimentResult.authenticity_score === 'number' ? sentimentResult.authenticity_score : null,
            sentiment: sentimentResult.sentiment || null,
            sentimentConfidence: typeof sentimentResult.confidence === 'number' ? sentimentResult.confidence : null,
            positivePercentage: typeof sentimentResult.positive_percentage === 'number' ? sentimentResult.positive_percentage : null,
            neutralPercentage: typeof sentimentResult.neutral_percentage === 'number' ? sentimentResult.neutral_percentage : null,
            negativePercentage: typeof sentimentResult.negative_percentage === 'number' ? sentimentResult.negative_percentage : null,
          };
        }
      }
    }
  } catch (err) {
    console.warn(`[Authenticity Analysis Notice] Could not calculate authenticity/sentiment for ${channelId}:`, err.message);
  }
  return null;
};

export const computeCreatorAuthenticity = async (channelId) => {
  const result = await computeCreatorSentimentAndAuthenticity(channelId);
  return result ? result.authenticityScore : null;
};

/**
 * Format raw creator object into normalized Recommendation response schema
 */
const normalizeCreatorResponse = (creator, productDomain = '', niche = '') => {
  const classification = youtubeNicheService.classifyCreator(creator, productDomain, niche);
  const creatorRegion = countryToRegion(creator.country);

  return {
    platform: 'YouTube',
    channelId: creator.channelId,
    channelName: creator.channelName,
    username: creator.handle || `@${creator.channelId}`,
    handle: creator.handle || `@${creator.channelId}`,
    thumbnail: creator.thumbnail,
    channelUrl: creator.channelUrl || `https://www.youtube.com/channel/${creator.channelId}`,
    subscribers: creator.subscribers !== null && creator.subscribers !== undefined ? creator.subscribers : 0,
    totalViews: creator.totalViews || 0,
    videoCount: creator.videoCount || 0,
    averageViews: creator.averageViews || 0,
    averageLikes: creator.averageLikes || 0,
    averageComments: creator.averageComments || 0,
    engagementRate: typeof creator.engagementRate === 'number' ? creator.engagementRate : (parseFloat(creator.engagementRate) || 0),
    authenticityScore: typeof creator.authenticityScore === 'number' ? creator.authenticityScore : null,
    sentiment: creator.sentiment || null,
    sentimentConfidence: typeof creator.sentimentConfidence === 'number' ? creator.sentimentConfidence : null,
    positivePercentage: typeof creator.positivePercentage === 'number' ? creator.positivePercentage : null,
    neutralPercentage: typeof creator.neutralPercentage === 'number' ? creator.neutralPercentage : null,
    negativePercentage: typeof creator.negativePercentage === 'number' ? creator.negativePercentage : null,
    productDomain: classification.productDomain,
    primaryProductDomain: classification.primaryProductDomain || classification.productDomain,
    secondaryProductDomains: classification.secondaryProductDomains || [],
    categoryMatch: classification.categoryMatch !== undefined ? classification.categoryMatch : true,
    categoryConfidence: classification.categoryConfidence !== undefined ? classification.categoryConfidence : classification.nicheConfidence,
    niche: classification.niche,
    nicheConfidence: classification.nicheConfidence,
    productDomainMatch: classification.productDomainMatch,
    matchedKeywords: classification.matchedKeywords,
    lastUpdated: creator.lastUpdated || new Date().toISOString(),
    influencerType: creator.subscribers < 10000 ? 'Nano' : creator.subscribers < 100000 ? 'Micro' : 'Macro',
    creatorLocation: creatorRegion,
    description: creator.description || '',
    recentVideos: creator.recentVideos || [],
    dataSource: 'youtube_api',
  };
};

/**
 * Helper to upsert a creator into MongoDB ONLY when user clicks Compare or selects creator for campaign
 */
export const saveCreatorToMongoDB = async (normalizedCreator) => {
  try {
    const filter = { platform: 'YouTube', channelId: normalizedCreator.channelId };

    let authScore = normalizedCreator.authenticityScore;
    let sentData = null;

    if (authScore === null || authScore === undefined) {
      sentData = await computeCreatorSentimentAndAuthenticity(normalizedCreator.channelId);
      if (sentData) {
        authScore = sentData.authenticityScore;
      }
    }

    const numericEngRate = typeof normalizedCreator.engagementRate === 'number'
      ? normalizedCreator.engagementRate
      : (parseFloat(normalizedCreator.engagementRate) || 0);

    const updateDoc = {
      name: normalizedCreator.channelName,
      handle: normalizedCreator.username || normalizedCreator.handle,
      avatar: normalizedCreator.thumbnail || '',
      platform: 'YouTube',
      platformId: normalizedCreator.channelId,
      channelId: normalizedCreator.channelId,
      subscribers: normalizedCreator.subscribers || 0,
      followers: formatCount(normalizedCreator.subscribers),
      followersCount: normalizedCreator.subscribers || 0,
      engagementRate: numericEngRate,
      authenticityScore: typeof authScore === 'number' ? authScore : undefined,
      sentiment: normalizedCreator.sentiment || sentData?.sentiment || undefined,
      sentimentConfidence: normalizedCreator.sentimentConfidence ?? sentData?.sentimentConfidence ?? undefined,
      positivePercentage: normalizedCreator.positivePercentage ?? sentData?.positivePercentage ?? undefined,
      neutralPercentage: normalizedCreator.neutralPercentage ?? sentData?.neutralPercentage ?? undefined,
      negativePercentage: normalizedCreator.negativePercentage ?? sentData?.negativePercentage ?? undefined,
      aiEngagementTier: normalizedCreator.aiEngagementTier || 'AVERAGE', // Save AI Tier
      matchScore: Math.round((normalizedCreator.nicheConfidence || 0.85) * 100),
      engagementRate: typeof normalizedCreator.engagementRate === 'number' ? normalizedCreator.engagementRate : 0,
      influencerType: normalizedCreator.influencerType || (normalizedCreator.subscribers < 10000 ? 'Nano' : normalizedCreator.subscribers < 100000 ? 'Micro' : 'Macro'),
      location: normalizedCreator.creatorLocation || normalizedCreator.country || 'Global',
      country: normalizedCreator.country || 'N/A',
      verified: true,
      totalViews: normalizedCreator.totalViews,
      videoCount: normalizedCreator.videoCount,
      averageViews: normalizedCreator.averageViews,
      averageLikes: normalizedCreator.averageLikes,
      averageComments: normalizedCreator.averageComments,
      productDomainMatch: normalizedCreator.productDomainMatch,
      productDomain: normalizedCreator.productDomain,
      niche: normalizedCreator.niche,
      nicheConfidence: normalizedCreator.nicheConfidence,
      matchedKeywords: normalizedCreator.matchedKeywords,
      dataSource: 'youtube_api',
      comparisonStatus: 'compared',
      lastUpdated: new Date(),
    };

    const options = { upsert: true, new: true, setDefaultsOnInsert: true };
    const doc = await Influencer.findOneAndUpdate(filter, updateDoc, options);
    return doc;
  } catch (err) {
    console.warn(`[MongoDB Warning] Could not save YouTube creator ${normalizedCreator.channelId}:`, err.message);
    throw err;
  }
};

function formatCount(num) {
  if (!num) return 'N/A';
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
}

/**
 * GET /api/v1/social/youtube/search
 */
export const searchCreatorsController = async (req, res, next) => {
  try {
    const { query, q, search, productDomain, niche } = req.query;
    const searchTerm = query || q || search || '';

    if (!searchTerm.trim()) {
      return res.status(400).json(new ApiError(400, 'Search query parameter is required'));
    }

    const rawCreators = await youtubeService.searchCreators(searchTerm, 24);
    const normalized = rawCreators.map((raw) => normalizeCreatorResponse(raw, productDomain, niche));

    res.status(200).json(new ApiResponse(200, normalized, 'YouTube creators retrieved successfully'));
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/social/youtube/channel/:channelId
 */
export const getChannelDetailsController = async (req, res, next) => {
  try {
    const { channelId } = req.params;
    const { productDomain, niche } = req.query;

    if (!channelId) {
      return res.status(400).json(new ApiError(400, 'Channel ID is required'));
    }

    const raw = await youtubeService.getChannelById(channelId);
    const normalized = normalizeCreatorResponse(raw, productDomain, niche);
    if (normalized.authenticityScore === null || normalized.authenticityScore === undefined || normalized.sentiment === null) {
      const sentData = await computeCreatorSentimentAndAuthenticity(channelId);
      if (sentData) {
        normalized.authenticityScore = sentData.authenticityScore;
        normalized.sentiment = sentData.sentiment;
        normalized.sentimentConfidence = sentData.sentimentConfidence;
        normalized.positivePercentage = sentData.positivePercentage;
        normalized.neutralPercentage = sentData.neutralPercentage;
        normalized.negativePercentage = sentData.negativePercentage;
      }
    }

    res.status(200).json(new ApiResponse(200, normalized, 'YouTube channel details retrieved'));
  } catch (error) {
    next(error);
  }
};

export const getChannelVideosController = async (req, res, next) => {
  try {
    const { channelId } = req.params;
    const maxResults = Number(req.query.maxResults) || 10;

    if (!channelId) {
      return res.status(400).json(new ApiError(400, 'Channel ID is required'));
    }

    const videos = await youtubeService.getChannelVideos(channelId, maxResults);
    res.status(200).json(new ApiResponse(200, videos, 'Channel videos retrieved successfully'));
  } catch (error) {
    res.status(200).json(new ApiResponse(200, [], 'No videos available'));
  }
};

export const getVideoCommentsController = async (req, res, next) => {
  try {
    const { videoId } = req.params;
    const { pageToken, maxResults } = req.query;

    if (!videoId) {
      return res.status(400).json(new ApiError(400, 'Video ID is required'));
    }

    const result = await youtubeService.getVideoComments(videoId, pageToken, Number(maxResults) || 15);
    res.status(200).json(new ApiResponse(200, result, 'Video comments retrieved successfully'));
  } catch (error) {
    next(error);
  }
};

export const getChannelCommentsController = async (req, res, next) => {
  try {
    const { channelId } = req.params;
    const { pageToken, maxResults } = req.query;

    if (!channelId) {
      return res.status(400).json(new ApiError(400, 'Channel ID is required'));
    }

    const result = await youtubeService.getChannelComments(channelId, pageToken, Number(maxResults) || 15);
    res.status(200).json(new ApiResponse(200, result, 'Channel comments retrieved successfully'));
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/social/youtube/recommendations
 * Filtered YouTube creators ranked by AI Engagement Tier
 */
export const getRecommendationsController = async (req, res, next) => {
  try {
    const { productDomain, niche, creatorNiche, search, query, creatorLocation, pageToken } = req.query;
    const searchTerm = (search || query || '').trim();
    const domainFilter = productDomain && productDomain !== 'All Domains' && productDomain !== 'All' ? productDomain : '';
    const nicheFilter = (niche || creatorNiche || '') && (niche || creatorNiche) !== 'All Niches' && (niche || creatorNiche) !== 'All' ? (niche || creatorNiche) : '';
    const locationFilter = creatorLocation && creatorLocation !== 'Any Location' && creatorLocation !== 'All' ? creatorLocation : '';

    let targetSearchQuery = searchTerm;

    if (!targetSearchQuery) {
      if (domainFilter && nicheFilter) {
        targetSearchQuery = `${domainFilter} ${nicheFilter} creator`;
      } else if (domainFilter) {
        targetSearchQuery = `${domainFilter} creator`;
      } else if (nicheFilter) {
        targetSearchQuery = `${nicheFilter} creator`;
      } else {
        targetSearchQuery = 'popular youtube creator';
      }
    }

    let rawCreators = [];
    let nextPageToken = null;

    try {
      const searchRes = await youtubeService.searchCreatorsWithPagination(targetSearchQuery, 24, pageToken);
      rawCreators = searchRes.items || [];
      nextPageToken = searchRes.nextPageToken || null;
    } catch (apiErr) {
      return next(apiErr);
    }

    let creators = rawCreators.map((raw) => normalizeCreatorResponse(raw, domainFilter, nicheFilter));

    // --- CALL PYTHON AI FOR EACH CREATOR TO GET PREDICTED ENGAGEMENT RATE & SENTIMENT ---
    for (let creator of creators) {
      try {
        const rateResponse = await predictEngagementRate({
          likes: creator.averageLikes || 0,
          views: creator.averageViews || 0,
          subscribers: creator.subscribers || 0,
          comments: creator.averageComments || 0,
        });
        creator.engagementRate = typeof rateResponse?.engagement_rate === 'number' ? rateResponse.engagement_rate : 0;
      } catch (err) {
        console.error('[AI Engagement Rate] Axios error:', err.message);
        creator.engagementRate = 0;
      }

      if (creator.authenticityScore === null || creator.sentiment === null) {
        try {
          const sentData = await computeCreatorSentimentAndAuthenticity(creator.channelId);
          if (sentData) {
            creator.authenticityScore = sentData.authenticityScore;
            creator.sentiment = sentData.sentiment;
            creator.sentimentConfidence = sentData.sentimentConfidence;
            creator.positivePercentage = sentData.positivePercentage;
            creator.neutralPercentage = sentData.neutralPercentage;
            creator.negativePercentage = sentData.negativePercentage;
          }
        } catch (sentErr) {
          console.warn(`[YouTube Controller] Sentiment fetch warning for ${creator.channelId}:`, sentErr.message);
        }
      }
    }

    if (domainFilter) {
      const lowerDomain = domainFilter.toLowerCase();
      creators = creators.filter((c) => {
        if (c.productDomain && c.productDomain.toLowerCase().includes(lowerDomain)) return true;
        if (c.primaryProductDomain && c.primaryProductDomain.toLowerCase().includes(lowerDomain)) return true;
        if (c.secondaryProductDomains && c.secondaryProductDomains.some((d) => d.toLowerCase().includes(lowerDomain))) return true;
        if (c.productDomainMatch === true) return true;
        return false;
      });
    }

    if (nicheFilter) {
      const lowerNiche = nicheFilter.toLowerCase();
      creators = creators.filter((c) => {
        if (c.niche && c.niche.toLowerCase().includes(lowerNiche)) return true;
        if (c.matchedKeywords && c.matchedKeywords.some((k) => k.toLowerCase().includes(lowerNiche))) return true;
        return false;
      });
    }

    if (locationFilter) {
      const lowerLoc = locationFilter.toLowerCase();
      creators = creators.filter((c) => {
        if (c.creatorLocation && c.creatorLocation.toLowerCase() === lowerLoc) return true;
        if (c.country && c.country.toLowerCase() === lowerLoc) return true;
        if (c.country && countryToRegion(c.country).toLowerCase() === lowerLoc) return true;
        return false;
      });
    }

    // --- SORT CREATORS: Final Match Percentage Descending ---
    creators.sort((a, b) => {
      const scoreA = Math.round((a.categoryConfidence || a.nicheConfidence || 0.88) * 100);
      const scoreB = Math.round((b.categoryConfidence || b.nicheConfidence || 0.88) * 100);
      return scoreB - scoreA;
    });

    res.status(200).json(
      new ApiResponse(
        200,
        {
          creators,
          nextPageToken,
          totalCount: creators.length,
          productDomain: domainFilter || 'All',
          niche: nicheFilter || 'All Niches',
          creatorLocation: locationFilter || 'Any Location',
        },
        'YouTube creator recommendations ranked by AI successfully'
      )
    );
  } catch (error) {
    next(error);
  }
};