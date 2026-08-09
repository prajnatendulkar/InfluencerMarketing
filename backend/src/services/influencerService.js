import mongoose from 'mongoose';
import { Influencer } from '../models/Influencer.js';

// Fallback in-memory store when local MongoDB service is offline
const inMemoryComparedStore = new Map();

export const influencerService = {
  async getAll(query = {}) {
    const { search, platform } = query;
    if (mongoose.connection.readyState === 1) {
      try {
        const filter = {};
        if (platform && platform !== 'All') {
          filter.platform = { $regex: `^${platform}$`, $options: 'i' };
        }
        if (search && search.trim()) {
          const s = search.trim();
          filter.$or = [
            { name: { $regex: s, $options: 'i' } },
            { handle: { $regex: s, $options: 'i' } },
            { niche: { $regex: s, $options: 'i' } },
          ];
        }
        const items = await Influencer.find(filter);
        return items || [];
      } catch (e) {}
    }
    return Array.from(inMemoryComparedStore.values());
  },

  async getById(id) {
    if (mongoose.connection.readyState === 1) {
      try {
        const item = await Influencer.findById(id);
        if (item) return item;
      } catch (e) {}
    }
    return inMemoryComparedStore.get(id) || null;
  },

  // Save creator ONLY when user clicks Compare (Requirement 1 & 2: Prevent Duplicates)
  async addToCompare(creatorData = {}) {
    const channelId = creatorData.channelId || creatorData.platformId || creatorData.id;
    const platform = creatorData.platform || 'YouTube';

    if (!channelId) {
      throw new Error('Creator channelId or platformId is required to save to compare');
    }

    if (mongoose.connection.readyState === 1) {
      try {
        const filter = { platform, channelId };
        let existing = await Influencer.findOne(filter);

        if (existing) {
          existing.comparisonStatus = 'compared';
          if (creatorData.subscribers) existing.subscribers = creatorData.subscribers;
          if (creatorData.averageViews) existing.averageViews = creatorData.averageViews;
          if (creatorData.averageLikes) existing.averageLikes = creatorData.averageLikes;
          if (creatorData.averageComments) existing.averageComments = creatorData.averageComments;
          if (creatorData.engagementRate) existing.engagementRate = `${creatorData.engagementRate}%`;
          existing.lastUpdated = new Date();
          await existing.save();
          return existing;
        }

        const newDoc = await Influencer.create({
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
          engagementRate: typeof creatorData.engagementRate === 'number' ? `${creatorData.engagementRate}%` : (creatorData.engagementRate || '0%'),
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
          comparisonStatus: 'compared',
          lastUpdated: new Date(),
        });

        return newDoc;
      } catch (err) {
        console.warn('[MongoDB Notice] Could not write to DB, falling back to memory store:', err.message);
      }
    }

    // In-Memory Fallback Implementation
    let existingMem = Array.from(inMemoryComparedStore.values()).find(
      (c) => c.platform === platform && c.channelId === channelId
    );

    if (existingMem) {
      existingMem.comparisonStatus = 'compared';
      return existingMem;
    }

    const mockId = creatorData._id || `inf_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
    const newMemObj = {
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
      followers: creatorData.subscribers ? creatorData.subscribers.toString() : '0',
      followersCount: creatorData.subscribers || 0,
      engagementRate: typeof creatorData.engagementRate === 'number' ? `${creatorData.engagementRate}%` : (creatorData.engagementRate || '0%'),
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
      comparisonStatus: 'compared',
      lastUpdated: new Date(),
    };

    inMemoryComparedStore.set(mockId, newMemObj);
    return newMemObj;
  },

  // Fetch active compared creators (Requirement 3)
  async getCompared() {
    if (mongoose.connection.readyState === 1) {
      try {
        const items = await Influencer.find({ comparisonStatus: 'compared' });
        return items || [];
      } catch (e) {}
    }
    const list = Array.from(inMemoryComparedStore.values());
    return list.filter((c) => c.comparisonStatus === 'compared');
  },

  // Mark creator as removed (Requirement 4)
  async removeFromCompare(id) {
    if (mongoose.connection.readyState === 1) {
      try {
        const doc = await Influencer.findById(id);
        if (doc) {
          doc.comparisonStatus = 'removed';
          await doc.save();
          return doc;
        }
      } catch (e) {}
    }
    const memObj = inMemoryComparedStore.get(id);
    if (memObj) {
      memObj.comparisonStatus = 'removed';
      return memObj;
    }
    return null;
  },

  // Restore creator back to active comparison
  async addBackToCompare(id) {
    if (mongoose.connection.readyState === 1) {
      try {
        const doc = await Influencer.findById(id);
        if (doc) {
          doc.comparisonStatus = 'compared';
          await doc.save();
          return doc;
        }
      } catch (e) {}
    }
    const memObj = inMemoryComparedStore.get(id);
    if (memObj) {
      memObj.comparisonStatus = 'compared';
      return memObj;
    }
    return null;
  },

  // Clean up unselected temporary comparison creators (used by campaignService)
  async cleanupUnselectedComparedCreators(selectedIds = []) {
    if (mongoose.connection.readyState === 1) {
      await Influencer.deleteMany({
        _id: { $nin: selectedIds },
        comparisonStatus: { $in: ['compared', 'removed'] },
      });
      await Influencer.updateMany(
        { _id: { $in: selectedIds } },
        { $set: { comparisonStatus: 'selected' } }
      );
    }

    for (const [key, val] of inMemoryComparedStore.entries()) {
      const valId = val._id ? val._id.toString() : val.id;
      if (selectedIds.includes(valId)) {
        val.comparisonStatus = 'selected';
      } else if (val.comparisonStatus === 'compared' || val.comparisonStatus === 'removed') {
        inMemoryComparedStore.delete(key);
      }
    }
  },

  async compare(ids = []) {
    if (!ids || ids.length === 0) {
      return await this.getCompared();
    }
    if (mongoose.connection.readyState === 1) {
      try {
        const items = await Influencer.find({ _id: { $in: ids } });
        return items || [];
      } catch (e) {}
    }
    return Array.from(inMemoryComparedStore.values()).filter((c) => ids.includes(c._id || c.id));
  },
};
