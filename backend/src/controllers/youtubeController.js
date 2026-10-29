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

const RESERVED_INSTAGRAM_PATHS = new Set([
  'p', 'reels', 'stories', 'explore', 'tv', 'direct', 'accounts',
  'developer', 'about', 'legal', 'privacy', 'terms', 'help', 'blog',
  'jobs', 'api', 'press', 'shop', 'guides'
]);

/**
 * Helper to parse public contact info (Instagram, Business Email) from public channel description text
 */
export const extractContactInfoFromDescription = (description = '', existingInstagramUrl = null) => {
  let instagramUrl = null;
  let instagramHandle = null;
  let businessEmail = null;

  const cleanHandle = (username) => {
    if (!username || typeof username !== 'string') return null;
    let raw = username.replace(/^@/, '').replace(/\/$/, '').replace(/\.+$/, '').trim();
    if (!raw) return null;
    if (RESERVED_INSTAGRAM_PATHS.has(raw.toLowerCase())) return null;
    if (!/^[a-zA-Z0-9._]{1,30}$/.test(raw)) return null;
    return raw;
  };

  // Priority 1: Existing structured Instagram URL
  if (existingInstagramUrl && typeof existingInstagramUrl === 'string' && existingInstagramUrl.trim()) {
    const cleaned = existingInstagramUrl.split('?')[0].split('#')[0];
    const match = cleaned.match(/(?:https?:\/\/)?(?:www\.)?instagram\.com\/([a-zA-Z0-9._]+)/i);
    if (match && match[1]) {
      const validUser = cleanHandle(match[1]);
      if (validUser) {
        instagramHandle = `@${validUser}`;
        instagramUrl = `https://www.instagram.com/${validUser}/`;
      }
    }
  }

  // Priority 2: Instagram URL found anywhere in public YouTube description
  if (!instagramUrl && description && typeof description === 'string') {
    const urlMatches = description.matchAll(/(?:https?:\/\/)?(?:www\.)?instagram\.com\/([a-zA-Z0-9._]+)/gi);
    for (const match of urlMatches) {
      if (match && match[1]) {
        const validUser = cleanHandle(match[1]);
        if (validUser) {
          instagramHandle = `@${validUser}`;
          instagramUrl = `https://www.instagram.com/${validUser}/`;
          break;
        }
      }
    }
  }

  // Priority 3: Explicit Instagram text/handle in description (e.g. "Instagram: @user", "IG - @user", "Instagram @user")
  if (!instagramUrl && description && typeof description === 'string') {
    const textMatches = description.matchAll(/(?:instagram|ig|insta|follow\s+(?:me\s+)?on\s+(?:instagram|ig|insta))\s*[:\-\s]\s*@?([a-zA-Z0-9._]{1,30})\b/gi);
    for (const match of textMatches) {
      if (match && match[1]) {
        const validUser = cleanHandle(match[1]);
        if (validUser) {
          instagramHandle = `@${validUser}`;
          instagramUrl = `https://www.instagram.com/${validUser}/`;
          break;
        }
      }
    }
  }

  // Priority 4: Business Email extraction from public text
  if (description && typeof description === 'string') {
    const emailMatches = description.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/gi);
    if (emailMatches && emailMatches.length > 0) {
      const ignoredDomains = ['youtube.com', 'google.com'];
      for (const email of emailMatches) {
        const lower = email.toLowerCase();
        if (
          !ignoredDomains.some((domain) => lower.endsWith(domain)) &&
          !lower.startsWith('support@') &&
          !lower.startsWith('copyright@') &&
          !lower.startsWith('no-reply@') &&
          !lower.startsWith('noreply@') &&
          !lower.startsWith('info@youtube')
        ) {
          businessEmail = email;
          break;
        }
      }
    }
  }

  const instagramDmUrl = instagramHandle ? 'https://www.instagram.com/direct/inbox/' : null;

  return {
    instagramUrl,
    instagramHandle,
    instagramDmUrl,
    businessEmail,
  };
};

/**
 * Format raw creator object into normalized Recommendation response schema
 */
const normalizeCreatorResponse = (creator, productDomain = '', niche = '') => {
  const classification = youtubeNicheService.classifyCreator(creator, productDomain, niche);
  const creatorRegion = countryToRegion(creator.country);
  const contacts = extractContactInfoFromDescription(creator.description || '');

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
    instagramUrl: creator.instagramUrl || contacts.instagramUrl || null,
    instagramHandle: creator.instagramHandle || contacts.instagramHandle || null,
    businessEmail: creator.businessEmail || contacts.businessEmail || null,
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

    const existingDoc = await Influencer.findOne(filter).lean();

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
      instagramUrl: normalizedCreator.instagramUrl || existingDoc?.instagramUrl || null,
      instagramHandle: normalizedCreator.instagramHandle || existingDoc?.instagramHandle || null,
      businessEmail: normalizedCreator.businessEmail || existingDoc?.businessEmail || null,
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
    const channelName = req.query.channelName || req.query.name || '';
    const maxResults = Number(req.query.maxResults) || 10;

    const videos = await youtubeService.getVideosForCreator({
      channelId: channelId !== 'undefined' && channelId !== 'null' ? channelId : '',
      channelName,
      maxResults,
    });

    res.status(200).json(new ApiResponse(200, videos, videos.length > 0 ? 'Channel videos retrieved successfully' : 'No public videos found for this channel.'));
  } catch (error) {
    res.status(200).json(new ApiResponse(200, [], 'No public videos found for this channel.'));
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
    const { productDomain, niche, creatorNiche, search, query, creatorLocation, region, pageToken } = req.query;
    const searchTerm = (search || query || '').trim();
    const domainFilter = productDomain && productDomain !== 'All Domains' && productDomain !== 'All' ? productDomain : '';
    const nicheFilter = (niche || creatorNiche || '') && (niche || creatorNiche) !== 'All Niches' && (niche || creatorNiche) !== 'All' ? (niche || creatorNiche) : '';
    const locationFilter = (creatorLocation || region || '') && (creatorLocation || region) !== 'Any Location' && (creatorLocation || region) !== 'All' ? (creatorLocation || region) : '';

    let rawCreators = [];
    let nextPageToken = null;
    let isQuotaFallback = false;

    try {
      const searchRes = await youtubeService.searchCreatorsMultiRegionWithFallbacks({
        search: searchTerm,
        query: searchTerm,
        productDomain: domainFilter,
        niche: nicheFilter,
        creatorLocation: locationFilter,
        pageToken,
        maxResults: 24,
      });

      rawCreators = searchRes.items || [];
      nextPageToken = searchRes.nextPageToken || null;
      isQuotaFallback = Boolean(searchRes.isQuotaFallback);
    } catch (apiErr) {
      if (apiErr.code === 'YOUTUBE_QUOTA_EXCEEDED' || apiErr.statusCode === 403) {
        console.warn('[YouTube API Notice] Quota exceeded on recommendations; serving safe fallback response.');
        return res.status(200).json(
          new ApiResponse(
            200,
            {
              creators: [],
              nextPageToken: null,
              totalCount: 0,
              productDomain: domainFilter || 'All',
              niche: nicheFilter || 'All Niches',
              creatorLocation: locationFilter || 'Any Location',
              quotaExceeded: true,
              message: 'YouTube API quota exceeded. Showing cached / fallback results.',
            },
            'YouTube API quota currently exceeded'
          )
        );
      }
      return next(apiErr);
    }

    let creators = rawCreators.map((raw) => {
      const norm = normalizeCreatorResponse(raw, domainFilter, nicheFilter);
      // Sensibly fill missing location if retrieved via targeted location query
      if ((!norm.creatorLocation || norm.creatorLocation === 'Unknown' || norm.creatorLocation === 'Global') && locationFilter) {
        norm.creatorLocation = locationFilter;
        if (!norm.country || norm.country === 'N/A') {
          norm.country = locationFilter;
        }
      }
      return norm;
    });

    // --- OPTIMIZED PARALLEL AI ENRICHMENT ---
    // 1. Predict engagement rate in parallel with safe heuristics fallback
    await Promise.all(
      creators.map(async (creator) => {
        const estLikes = creator.averageLikes || 0;
        const estViews = creator.averageViews || 1;
        const heuristicRate = estViews > 0 && estLikes > 0
          ? Number(Math.min(12, Math.max(1.2, (estLikes / estViews) * 100)).toFixed(2))
          : 4.5;

        try {
          const rateResponse = await predictEngagementRate({
            likes: estLikes,
            views: estViews,
            subscribers: creator.subscribers || 0,
            comments: creator.averageComments || 0,
            niche: creator.niche,
            region: creator.creatorLocation,
          });
          const predicted = typeof rateResponse?.engagement_rate === 'number' ? rateResponse.engagement_rate : null;
          creator.engagementRate = predicted !== null && predicted > 0 ? predicted : heuristicRate;
        } catch (err) {
          creator.engagementRate = heuristicRate;
        }
      })
    );

    // Filter prioritizing domain & niche, but never drop all results when retrieved via fallbacks
    let filteredCreators = [...creators];

    if (domainFilter) {
      const lowerDomain = domainFilter.toLowerCase();
      const domainMatches = filteredCreators.filter((c) => {
        if (c.productDomain && c.productDomain.toLowerCase().includes(lowerDomain)) return true;
        if (c.primaryProductDomain && c.primaryProductDomain.toLowerCase().includes(lowerDomain)) return true;
        if (c.secondaryProductDomains && c.secondaryProductDomains.some((d) => d.toLowerCase().includes(lowerDomain))) return true;
        if (c.productDomainMatch === true) return true;
        return false;
      });
      if (domainMatches.length >= 3) {
        filteredCreators = domainMatches;
      }
    }

    if (nicheFilter) {
      const lowerNiche = nicheFilter.toLowerCase();
      const nicheMatches = filteredCreators.filter((c) => {
        if (c.niche && c.niche.toLowerCase().includes(lowerNiche)) return true;
        if (c.matchedKeywords && c.matchedKeywords.some((k) => k.toLowerCase().includes(lowerNiche))) return true;
        return false;
      });
      if (nicheMatches.length >= 3) {
        filteredCreators = nicheMatches;
      }
    }

    if (locationFilter) {
      const lowerLoc = locationFilter.toLowerCase();
      const locMatches = filteredCreators.filter((c) => {
        if (c.creatorLocation && c.creatorLocation.toLowerCase() === lowerLoc) return true;
        if (c.country && c.country.toLowerCase() === lowerLoc) return true;
        if (c.country && countryToRegion(c.country).toLowerCase() === lowerLoc) return true;
        return false;
      });
      if (locMatches.length >= 3) {
        filteredCreators = locMatches;
      }
    }

    // Use filtered results if available, else retain all results retrieved by fallback search
    const finalCreators = filteredCreators.length > 0 ? filteredCreators : creators;

    // --- SORT CREATORS: Final Match Percentage Descending ---
    finalCreators.sort((a, b) => {
      const scoreA = Math.round((a.categoryConfidence || a.nicheConfidence || 0.88) * 100);
      const scoreB = Math.round((b.categoryConfidence || b.nicheConfidence || 0.88) * 100);
      return scoreB - scoreA;
    });

    res.status(200).json(
      new ApiResponse(
        200,
        {
          creators: finalCreators,
          nextPageToken,
          totalCount: finalCreators.length,
          productDomain: domainFilter || 'All',
          niche: nicheFilter || 'All Niches',
          creatorLocation: locationFilter || 'Any Location',
          isQuotaFallback,
        },
        'YouTube creator recommendations ranked by AI successfully'
      )
    );
  } catch (error) {
    next(error);
  }
};
/**
 * POST /api/v1/social/youtube/sentiment-batch
 * Process comment sentiment and authenticity for a list of channel IDs in bounded parallel batches of 6
 */
export const getBatchSentimentController = async (req, res, next) => {
  try {
    const { channelIds } = req.body;
    if (!Array.isArray(channelIds) || channelIds.length === 0) {
      return res.status(200).json(new ApiResponse(200, {}, 'No channel IDs provided'));
    }

    const results = {};
    const CHUNK_SIZE = 6;

    for (let i = 0; i < channelIds.length; i += CHUNK_SIZE) {
      const chunk = channelIds.slice(i, i + CHUNK_SIZE);
      await Promise.all(
        chunk.map(async (channelId) => {
          try {
            const sentData = await computeCreatorSentimentAndAuthenticity(channelId);
            if (sentData) {
              results[channelId] = sentData;
            } else {
              results[channelId] = { commentsDisabled: true };
            }
          } catch (err) {
            results[channelId] = { commentsDisabled: true };
          }
        })
      );
    }

    res.status(200).json(new ApiResponse(200, results, 'Batch sentiment analysis completed'));
  } catch (error) {
    next(error);
  }
};
