import mongoose from 'mongoose';
import { Influencer } from '../models/Influencer.js';
import { Campaign } from '../models/Campaign.js';

// Fallback in-memory store for temporary comparison sessions
const inMemoryComparedStore = new Map();

/**
 * Unified Engagement Rate Formula across all YouTube Creators:
 * Engagement Rate (%) = ((Average Likes + Average Comments) / Average Views) * 100
 * (Documented in accordance with Requirement 5)
 */
export const calculateEngagementRate = (avgLikes, avgComments, avgViews) => {
  if (typeof avgViews !== 'number' || isNaN(avgViews) || avgViews <= 0) {
    return null;
  }
  const likes = typeof avgLikes === 'number' && !isNaN(avgLikes) ? avgLikes : 0;
  const comments = typeof avgComments === 'number' && !isNaN(avgComments) ? avgComments : 0;
  const rate = ((likes + comments) / avgViews) * 100;
  return Number(rate.toFixed(2));
};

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

    let engRate = calculateEngagementRate(likes, comments, views);
    if (engRate === null && doc.engagementRate) {
      const parsedStr = parseFloat(doc.engagementRate);
      if (!isNaN(parsedStr)) engRate = parsedStr;
    }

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
        return items || [];
      } catch (e) {}
    }
    return Array.from(inMemoryComparedStore.values());
  },

  async getById(id, teamId = null) {
    if (mongoose.connection.readyState === 1) {
      try {
        const filter = { _id: id };
        if (teamId) filter.teamId = teamId;
        const item = await Influencer.findOne(filter) || await Influencer.findById(id);
        if (item) return item;
      } catch (e) {}
    }
    return inMemoryComparedStore.get(id) || null;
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

    let calculatedEngRate = calculateEngagementRate(
      creatorData.averageLikes,
      creatorData.averageComments,
      creatorData.averageViews
    );
    let engRateStr = calculatedEngRate !== null ? `${calculatedEngRate}%` : (creatorData.engagementRate || 'N/A');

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
          existing.engagementRate = engRateStr;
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
          engagementRate: engRateStr,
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
