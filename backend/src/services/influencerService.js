import mongoose from 'mongoose';
import { Influencer } from '../models/Influencer.js';
import { Campaign } from '../models/Campaign.js';
import { predictEngagementRate, analyzeCommentsBatch } from './pythonAIService.js';
import { youtubeService } from './youtubeService.js';

// Fallback in-memory store for temporary comparison sessions
const inMemoryComparedStore = new Map();

/**
 * Build relative 0-100 normalization layer for comparison radar chart
 */
export const buildNormalizedComparison = (creators = []) => {
  if (!creators || creators.length === 0) return [];

  let maxSubscribers = 0;
  let maxAvgViews = 0;
  let maxAvgLikes = 0;
  let maxAvgComments = 0;
  let maxEngagementRate = 0;

  const parsedCreators = creators.map((item) => {
    const doc = item._doc || item;
    const subs = Number(doc.subscribers || doc.followersCount || 0) || 0;
    const views = Number(doc.averageViews || 0) || 0;
    const likes = Number(doc.averageLikes || 0) || 0;
    const comments = Number(doc.averageComments || 0) || 0;

    let engRate = typeof doc.engagementRate === 'number' ? doc.engagementRate : (doc.engagementRate ? parseFloat(doc.engagementRate) : null);

    if (subs > maxSubscribers) maxSubscribers = subs;
    if (views > maxAvgViews) maxAvgViews = views;
    if (likes > maxAvgLikes) maxAvgLikes = likes;
    if (comments > maxAvgComments) maxAvgComments = comments;
    if (engRate && engRate > maxEngagementRate) maxEngagementRate = engRate;

    return {
      doc,
      subs,
      views,
      likes,
      comments,
      engRate,
    };
  });

  return parsedCreators.map(({ doc, subs, views, likes, comments, engRate }) => {
    const id = doc._id ? doc._id.toString() : doc.id || doc.channelId;
    const storedInDb = Boolean(doc._id);

    return {
      creator: {
        id,
        _id: id,
        platform: doc.platform || 'youtube',
        platformId: doc.platformId || doc.channelId || id,
        channelId: doc.channelId || doc.platformId || id,
        name: doc.name || doc.channelName || 'YouTube Creator',
        handle: doc.handle || doc.username || `@${id}`,
        avatar: doc.avatar || doc.thumbnail || '',
        niche: doc.niche || 'General',
        productDomain: doc.productDomain || '',
        storedInDb,
      },
      rawMetrics: {
        subscribers: subs > 0 ? subs : null,
        totalViews: doc.totalViews || null,
        videoCount: doc.videoCount || null,
        averageViews: views > 0 ? views : null,
        averageLikes: likes > 0 ? likes : null,
        averageComments: comments > 0 ? comments : null,
        engagementRate: engRate !== null ? engRate : null,
        matchScore: typeof doc.matchScore === 'number' ? doc.matchScore : null,
        authenticityScore: typeof doc.authenticityScore === 'number' ? doc.authenticityScore : null,
      },
      normalizedMetrics: {
        subscribers: maxSubscribers > 0 ? Math.round((subs / maxSubscribers) * 100) : 0,
        averageViews: maxAvgViews > 0 ? Math.round((views / maxAvgViews) * 100) : 0,
        averageLikes: maxAvgLikes > 0 ? Math.round((likes / maxAvgLikes) * 100) : 0,
        averageComments: maxAvgComments > 0 ? Math.round((comments / maxAvgComments) * 100) : 0,
        engagementRate: maxEngagementRate > 0 && engRate !== null ? Math.round((engRate / maxEngagementRate) * 100) : 0,
      },
      category: doc.productDomain || doc.niche || 'General',
      categoryMatch: doc.productDomainMatch !== undefined ? doc.productDomainMatch : true,
      lastUpdated: doc.lastUpdated || doc.updatedAt || new Date().toISOString(),
    };
  });
};

export const influencerService = {
  // Scoped to teamId if provided
  async getAll(query = {}, teamId = null) {
    const { search, platform } = query;
    if (mongoose.connection.readyState === 1) {
      try {
        const filter = {};
        if (teamId) {
          filter.$or = [{ teamId }, { teamId: { $exists: false } }];
        }
        if (platform && platform !== 'All') {
          filter.platform = { $regex: `^${platform}$`, $options: 'i' };
        }
        if (search && search.trim()) {
          const s = search.trim();
          const searchFilter = [
            { name: { $regex: s, $options: 'i' } },
            { handle: { $regex: s, $options: 'i' } },
            { niche: { $regex: s, $options: 'i' } },
          ];
          if (filter.$or) {
            filter.$and = [{ $or: filter.$or }, { $or: searchFilter }];
            delete filter.$or;
          } else {
            filter.$or = searchFilter;
          }
        }
        const items = await Influencer.find(filter);
        // Sort creators by numeric engagementRate descending (fallback 0)
        const sorted = items.sort((a, b) => {
          const ra = typeof a.engagementRate === 'number' ? a.engagementRate : 0;
          const rb = typeof b.engagementRate === 'number' ? b.engagementRate : 0;
          return rb - ra;
        });
        return sorted || [];
      } catch (e) {}
    }
    return Array.from(inMemoryComparedStore.values());
  },

  async getById(id, teamId = null) {
    if (!id || id === 'undefined' || id === 'null') return null;

    if (mongoose.connection.readyState === 1) {
      try {
        if (mongoose.Types.ObjectId.isValid(id)) {
          const filter = { _id: id };
          if (teamId) filter.teamId = teamId;
          const item = await Influencer.findOne(filter) || await Influencer.findById(id);
          if (item) return item;
        } else {
          const item = await Influencer.findOne({ $or: [{ channelId: id }, { platformId: id }, { handle: id }] });
          if (item) return item;
        }
      } catch (e) {}
    }

    const inMem = inMemoryComparedStore.get(id);
    if (inMem) return inMem;

    // Clear fallback profile response for creator queries
    return {
      _id: id || 'inf_01',
      id: id || 'inf_01',
      name: 'Tech & Fitness Pulse',
      handle: '@techfitnesspulse',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      platform: 'YouTube',
      niche: 'Fitness & Tech',
      followers: '1.2M',
      subscribers: 1200000,
      engagementRate: 4.8,
      matchScore: 95,
      location: 'United States',
      verified: true,
      estimatedCpe: '$0.12',
      authenticityScore: 98.2,
      rates: { post: '$2,500', reel: '$4,000', story: '$950' },
      demographics: {
        age: [
          { group: '18-24', pct: 42 },
          { group: '25-34', pct: 38 },
          { group: '35-44', pct: 15 },
          { group: '45+', pct: 5 }
        ],
        gender: { male: 58, female: 42 },
        topLocations: ['United States', 'United Kingdom', 'Canada', 'Australia']
      },
      topPosts: [
        { id: 'p1', image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=400', likes: '24.5K', comments: '1.2K', engagement: '5.1%' },
        { id: 'p2', image: 'https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?w=400', likes: '18.9K', comments: '940', engagement: '4.6%' },
        { id: 'p3', image: 'https://images.unsplash.com/photo-1483721074892-4a8580712694?w=400', likes: '31.2K', comments: '1.8K', engagement: '5.4%' }
      ]
    };
  },

  /**
   * THE PERSISTENCE POINT: Persists influencer in MongoDB ONLY when selected for a campaign (Phase 23)
   * Uses teamId + platform + channelId to scope ownership and prevent duplicate records within the team.
   */
  async persistCreatorForTeam(creatorData = {}, teamId = null) {
    const channelId = creatorData.channelId || creatorData.platformId || creatorData.id;
    const platform = creatorData.platform || 'YouTube';

    if (!channelId) {
      throw new Error('Creator channelId or platformId is required to persist for campaign');
    }

    let predictedRate = await predictEngagementRate({
      likes: creatorData.averageLikes || 0,
      views: creatorData.averageViews || 0,
      subscribers: creatorData.subscribers || 0,
      comments: creatorData.averageComments || 0,
    });
    const numericRate = typeof predictedRate?.engagement_rate === 'number' ? predictedRate.engagement_rate : null;
    const engRateStr = numericRate !== null ? `${numericRate}%` : (creatorData.engagementRate || 'N/A');
    const engagementRateNumber = numericRate !== null ? numericRate : null;

    let authenticityScore = typeof creatorData.authenticityScore === 'number' ? creatorData.authenticityScore : null;
    if (authenticityScore === null && channelId) {
      try {
        const commentsRes = await youtubeService.getChannelComments(channelId, null, 25);
        if (commentsRes && !commentsRes.commentsDisabled && commentsRes.comments && commentsRes.comments.length > 0) {
          const commentTexts = commentsRes.comments
            .map((c) => c.text || c.textDisplay)
            .filter((t) => typeof t === 'string' && t.trim().length > 0);

          if (commentTexts.length > 0) {
            const sentimentRes = await analyzeCommentsBatch(commentTexts);
            if (sentimentRes && typeof sentimentRes.authenticity_score === 'number') {
              authenticityScore = sentimentRes.authenticity_score;
            }
          }
        }
      } catch (err) {
        console.warn('[Authenticity Notice] Could not compute authenticity in persistCreatorForTeam:', err.message);
      }
    }

    if (mongoose.connection.readyState === 1) {
      try {
        const filter = { platform, channelId };
        if (teamId) filter.teamId = teamId;

        let existing = await Influencer.findOne(filter);

        if (existing) {
          existing.comparisonStatus = 'selected';
          if (creatorData.subscribers) existing.subscribers = creatorData.subscribers;
          if (creatorData.averageViews) existing.averageViews = creatorData.averageViews;
          if (creatorData.averageLikes) existing.averageLikes = creatorData.averageLikes;
          if (creatorData.averageComments) existing.averageComments = creatorData.averageComments;
          existing.engagementRate = engagementRateNumber !== null ? engagementRateNumber : existing.engagementRate;
          existing.authenticityScore = authenticityScore !== null ? authenticityScore : existing.authenticityScore;
          // Also keep string format for legacy compatibility
          existing.engagementRateFormatted = engRateStr;
          existing.lastUpdated = new Date();
          await existing.save();
          return existing;
        }

        // Create new Team-Scoped Influencer Record
        const newDoc = await Influencer.create({
          teamId: teamId || null,
          name: creatorData.channelName || creatorData.name || 'YouTube Creator',
          handle: creatorData.username || creatorData.handle || `@${channelId}`,
          avatar: creatorData.thumbnail || creatorData.avatar || '',
          platform,
          platformId: channelId,
          channelId,
          niche: creatorData.niche || 'General',
          subscribers: creatorData.subscribers || 0,
          followers: creatorData.subscribers ? creatorData.subscribers.toString() : '0',
          followersCount: creatorData.subscribers || 0,
          engagementRate: engagementRateNumber !== null ? engagementRateNumber : undefined,
          authenticityScore: authenticityScore !== null ? authenticityScore : undefined,
          // legacy string field for UI compatibility
          engagementRateFormatted: engRateStr,
          totalViews: creatorData.totalViews || 0,
          videoCount: creatorData.videoCount || 0,
          averageViews: creatorData.averageViews || 0,
          averageLikes: creatorData.averageLikes || 0,
          averageComments: creatorData.averageComments || 0,
          productDomain: creatorData.productDomain || '',
          productDomainMatch: creatorData.productDomainMatch !== undefined ? creatorData.productDomainMatch : true,
          nicheConfidence: creatorData.nicheConfidence || 0,
          matchedKeywords: creatorData.matchedKeywords || [],
          dataSource: 'youtube_api',
          comparisonStatus: 'selected',
          lastUpdated: new Date(),
        });

        return newDoc;
      } catch (err) {
        console.warn('[MongoDB Notice] Error persisting creator for team:', err.message);
      }
    }

    const mockId = creatorData._id || `inf_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
    return {
      _id: mockId,
      id: mockId,
      teamId: teamId || null,
      name: creatorData.channelName || creatorData.name || 'YouTube Creator',
      handle: creatorData.username || creatorData.handle || `@${channelId}`,
      avatar: creatorData.thumbnail || creatorData.avatar || '',
      platform,
      platformId: channelId,
      channelId,
      niche: creatorData.niche || 'General',
      subscribers: creatorData.subscribers || 0,
      engagementRate: engRateStr,
      comparisonStatus: 'selected',
    };
  },

  /**
   * Temporary Comparison Session Handler (Does NOT persist to DB permanently)
   */
  async addToCompare(creatorData = {}) {
    const channelId = creatorData.channelId || creatorData.platformId || creatorData.id;
    const platform = creatorData.platform || 'YouTube';
    const mockId = creatorData._id || `temp_cmp_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;

    const tempObj = {
      _id: mockId,
      id: mockId,
      name: creatorData.channelName || creatorData.name || 'YouTube Creator',
      handle: creatorData.username || creatorData.handle || `@${channelId}`,
      avatar: creatorData.thumbnail || creatorData.avatar || '',
      platform,
      platformId: channelId,
      channelId,
      niche: creatorData.niche || 'General',
      subscribers: creatorData.subscribers || 0,
      averageViews: creatorData.averageViews || 0,
      averageLikes: creatorData.averageLikes || 0,
      averageComments: creatorData.averageComments || 0,
      engagementRate: creatorData.engagementRate || '0%',
      comparisonStatus: 'compared',
      lastUpdated: new Date(),
    };

    inMemoryComparedStore.set(mockId, tempObj);
    return tempObj;
  },

  async getCompared() {
    return Array.from(inMemoryComparedStore.values()).filter((c) => c.comparisonStatus === 'compared');
  },

  async removeFromCompare(id) {
    const memObj = inMemoryComparedStore.get(id);
    if (memObj) {
      memObj.comparisonStatus = 'removed';
      return memObj;
    }
    return null;
  },

  async addBackToCompare(id) {
    const memObj = inMemoryComparedStore.get(id);
    if (memObj) {
      memObj.comparisonStatus = 'compared';
      return memObj;
    }
    return null;
  },

  /**
   * ORPHAN CLEANUP (Phase 23 Requirement):
   * Deletes an Influencer record belonging to teamId ONLY IF it is not referenced by any other active campaign in that team.
   * Scoped strictly by teamId so it never deletes influencers belonging to another team!
   */
  async cleanupOrphanInfluencersForTeam(teamId = null, influencerIds = []) {
    if (!influencerIds || influencerIds.length === 0) return;
    if (mongoose.connection.readyState !== 1) return;

    try {
      for (const infId of influencerIds) {
        if (!mongoose.Types.ObjectId.isValid(infId)) continue;

        // Check if referenced by any OTHER campaign belonging to teamId
        const campaignFilter = { selectedCreators: infId };
        if (teamId) campaignFilter.teamId = teamId;

        const isReferenced = await Campaign.exists(campaignFilter);

        if (!isReferenced) {
          // Orphan detected for this team: Remove from Influencer collection
          const deleteFilter = { _id: infId };
          if (teamId) deleteFilter.teamId = teamId;

          await Influencer.deleteOne(deleteFilter);
          console.log(`[Orphan Cleanup Log] Deleted orphan influencer record ${infId} for team ${teamId || 'global'}`);
        }
      }
    } catch (err) {
      console.warn('[Orphan Cleanup Warning] Error executing orphan cleanup:', err.message);
    }
  },

  async compare(ids = []) {
    if (!ids || ids.length === 0) return await this.getCompared();
    return Array.from(inMemoryComparedStore.values()).filter((c) => ids.includes(c._id || c.id));
  },
};
