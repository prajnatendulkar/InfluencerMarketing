import mongoose from 'mongoose';
import { Campaign } from '../models/Campaign.js';
import { analyzeCampaign } from '../services/pythonAIService.js';
import { influencerService } from './influencerService.js';
import { ApiError } from '../utils/apiError.js';

export const campaignService = {
  async getAll(userId = null, teamId = null) {
    if (mongoose.connection.readyState === 1) {
      try {
        const filter = {};
        if (teamId) {
          filter.$or = [{ teamId }, { user: userId }];
        } else if (userId) {
          filter.user = userId;
        }
        const items = await Campaign.find(filter).populate('selectedCreators');
        return items || [];
<<<<<<< HEAD
      } catch (e) { }
=======
      } catch (e) {
        console.error('[campaignService.getAll] Error fetching campaigns:', e.message);
      }
>>>>>>> origin/prajna
    }
    return [];
  },

  async getById(id, userId = null, teamId = null) {
    if (!id || id === 'undefined' || id === 'null') {
      return null;
    }

    if (mongoose.connection.readyState === 1) {
<<<<<<< HEAD
      try {
        const item = await Campaign.findById(id).populate('selectedCreators');
        return item;
      } catch (e) { }
=======
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return null;
      }

      const item = await Campaign.findById(id).populate('selectedCreators');
      if (!item) return null;

      // Enforce Team-Level Resource Authorization (Requirement 4)
      if (teamId && item.teamId && item.teamId.toString() !== teamId.toString() && item.user?.toString() !== userId?.toString()) {
        throw new ApiError(403, 'Access denied. You do not have permission to view this campaign.');
      }
      return item;
>>>>>>> origin/prajna
    }
    return null;
  },

  async create(data) {
    const {
      user,
      userObj,
      name,
      productDomain,
      creatorNiche,
      creatorLocation,
      objective,
      budget,
      startDate,
      endDate,
      targetGeography,
      minAge,
      maxAge,
      contentType,
      selectedCreatorIds = [],
      comparedCreators: passedComparedCreators = [],
    } = data;

    const teamId = userObj?.brandId || userObj?.teamId || userObj?._id || user || null;

    // Validate Age Range
    const minAgeNum = Number(minAge);
    const maxAgeNum = Number(maxAge);

    if (isNaN(minAgeNum) || minAgeNum < 14 || minAgeNum > 100) {
      throw new ApiError(400, 'Minimum target age must be between 14 and 100');
    }

    if (isNaN(maxAgeNum) || maxAgeNum < 14 || maxAgeNum > 100) {
      throw new ApiError(400, 'Maximum target age must be between 14 and 100');
    }

    if (minAgeNum > maxAgeNum) {
<<<<<<< HEAD
      throw new Error(
        'Minimum target age cannot be greater than maximum target age'
      );
=======
      throw new ApiError(400, 'Minimum target age cannot be greater than maximum target age');
>>>>>>> origin/prajna
    }

    const selectedIds = Array.isArray(selectedCreatorIds)
      ? selectedCreatorIds
      : [];

    let session = null;
    let useTransaction = false;

    try {
      // Start MongoDB transaction only when supported
      if (
        mongoose.connection.readyState === 1 &&
        mongoose.connection.client &&
        mongoose.connection.replicaSet
      ) {
        session = await mongoose.startSession();
        session.startTransaction();
        useTransaction = true;
      }

<<<<<<< HEAD
      // STEP 1: Run AI analysis
      let aiResult = null;

      try {
        aiResult = await analyzeCampaign(data);

        console.log('================================');
        console.log('AI Result:', {
          sentiment: aiResult.sentiment,
          confidence: aiResult.confidence,
        });
        console.log('================================');
      } catch (aiErr) {
        console.error(
          'Python AI connection error:',
          aiErr.message
        );
      }

      // STEP 2: Find selected/comparison creators
      let comparedCreators = [];

      if (selectedIds.length > 0) {
        for (const id of selectedIds) {
          const doc = await influencerService.getById(id);

          if (doc) {
            comparedCreators.push(doc);
          }
=======
    try {
      // Step 1: Collect creator candidates from passed state or comparison session
      let candidateCreators = [];
      if (passedComparedCreators && passedComparedCreators.length > 0) {
        candidateCreators = passedComparedCreators;
      } else if (selectedIds.length > 0) {
        for (const id of selectedIds) {
          const doc = await influencerService.getById(id);
          if (doc) candidateCreators.push(doc);
>>>>>>> origin/prajna
        }
      } else {
        candidateCreators = await influencerService.getCompared();
      }

<<<<<<< HEAD
      const validSelectedIds = comparedCreators.map((c) =>
        c._id ? c._id.toString() : c.id
      );

      // STEP 3: Build creator snapshots
      const creatorSnapshots = comparedCreators.map((c) => ({
        channelId:
          c.channelId ||
          c.platformId ||
          (c._id ? c._id.toString() : c.id),

=======
      // Filter only selected creators if specific IDs provided
      if (selectedIds.length > 0) {
        candidateCreators = candidateCreators.filter((c) => {
          const key = c._id ? c._id.toString() : c.id || c.channelId;
          return selectedIds.includes(key) || selectedIds.includes(c._id);
        });
      }

      // Step 2: PERSISTENCE POINT — Save selected creators to MongoDB scoped by teamId
      const persistedInfluencers = [];
      for (const creator of candidateCreators) {
        const doc = await influencerService.persistCreatorForTeam(creator, teamId);
        if (doc) persistedInfluencers.push(doc);
      }

      const validSelectedIds = persistedInfluencers.map((c) => (c._id ? c._id.toString() : c.id));

      // Build historical creator snapshots for reporting
      const creatorSnapshots = persistedInfluencers.map((c) => ({
        channelId: c.channelId || c.platformId || (c._id ? c._id.toString() : c.id),
>>>>>>> origin/prajna
        creatorName: c.name || c.channelName,

        platform: c.platform || 'YouTube',

        subscribers:
          c.subscribers ||
          c.followersCount ||
          0,

        averageViews: c.averageViews || 0,

        averageLikes: c.averageLikes || 0,

        averageComments: c.averageComments || 0,
<<<<<<< HEAD

        engagementRate:
          parseFloat(c.engagementRate) || 0,

        niche: c.niche || 'General',

        productDomain:
          c.productDomain ||
          productDomain ||
          '',
      }));

      // STEP 4: Create Campaign payload
=======
        engagementRate: parseFloat(c.engagementRate) || 0,
        niche: c.niche || creatorNiche || 'General',
        productDomain: c.productDomain || productDomain || '',
      }));

      // Step 3: Create Campaign Document
>>>>>>> origin/prajna
      const campaignPayload = {
        user: user || null,
        teamId: teamId || null,
        name,
        productDomain,
        creatorNiche: creatorNiche || 'All Niches',
        creatorLocation: creatorLocation || 'Any Location',
        objective,

        budget: Number(budget) || 50000,

        spent: 0,
        reach: '0M',
        impressions: '0M',
        conversions: 0,
        roi: '1.0x',
<<<<<<< HEAD

        startDate: startDate
          ? new Date(startDate)
          : new Date(),

        endDate: endDate
          ? new Date(endDate)
          : new Date(
            Date.now() +
            30 * 24 * 60 * 60 * 1000
          ),

        targetGeography:
          targetGeography ||
          'North America & EU',

        contentType:
          contentType ||
          'YouTube Video',

=======
        startDate: startDate ? new Date(startDate) : new Date(),
        endDate: endDate ? new Date(endDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        targetGeography: targetGeography || 'North America',
        contentType: contentType || 'YouTube Videos and Shorts',
>>>>>>> origin/prajna
        minAge: minAgeNum,
        maxAge: maxAgeNum,

        creatorsCount:
          validSelectedIds.length,

        status: 'active',

        selectedCreators:
          validSelectedIds.filter((id) =>
            mongoose.Types.ObjectId.isValid(id)
          ),

        creatorSnapshots,

        aiAnalysis: aiResult
          ? {
            sentiment: aiResult.sentiment,
            confidence: aiResult.confidence,
          }
          : undefined,
      };

      // STEP 5: Create campaign in MongoDB
      if (mongoose.connection.readyState !== 1) {
        throw new Error(
          'MongoDB is not connected. Campaign cannot be created.'
        );
      }

      let newCampaign;

      if (useTransaction) {
        const createdArray = await Campaign.create(
          [campaignPayload],
          { session }
        );

        newCampaign = createdArray[0];
      } else {
        newCampaign =
          await Campaign.create(campaignPayload);
      }

      if (!newCampaign) {
        throw new Error(
          'Failed to create campaign record in database.'
        );
      }

<<<<<<< HEAD
      // STEP 6: Cleanup ONLY after campaign succeeds
      await influencerService.cleanupUnselectedComparedCreators(
        validSelectedIds
      );

      // STEP 7: Commit transaction
=======
>>>>>>> origin/prajna
      if (useTransaction && session) {
        await session.commitTransaction();
        session.endSession();
      }

      console.log(
        '[CampaignService] Campaign created successfully:',
        newCampaign._id
      );

      return newCampaign;

    } catch (error) {
<<<<<<< HEAD
      // STEP 8: Rollback if something fails
=======
>>>>>>> origin/prajna
      if (useTransaction && session) {
        await session.abortTransaction();
        session.endSession();
      }
<<<<<<< HEAD

      console.error(
        '[CampaignService Error] Campaign creation failed:',
        error.message
      );

      throw error;
    }
  },
  async getMetrics() {
    try {
      const activeCount = await Campaign.countDocuments({ status: 'active' });
      return {
        activeCampaigns: activeCount || 14,
        campaignsGrowth: '+18.5%',
        totalReach: '28.4M',
        reachGrowth: '+24.2%',
        avgRoi: '4.8x',
        roiGrowth: '+0.6x',
        aiMatchedCreators: 1240,
        matchRate: '96.8%',
      };
    } catch (e) {
      return {
        activeCampaigns: 14,
        campaignsGrowth: '+18.5%',
        totalReach: '28.4M',
        reachGrowth: '+24.2%',
        avgRoi: '4.8x',
        roiGrowth: '+0.6x',
        aiMatchedCreators: 1240,
        matchRate: '96.8%',
      };
=======
      console.error('[CampaignService Error] Campaign creation failed:', error.message);
      throw error;
    }
  },

  async deleteCampaign(id, userObj = null) {
    if (mongoose.connection.readyState !== 1) return true;

    const teamId = userObj?.brandId || userObj?.teamId || userObj?._id || null;
    const filter = { _id: id };
    if (teamId) filter.$or = [{ teamId }, { user: userObj?._id }];

    const campaign = await Campaign.findOne(filter);
    if (!campaign) {
      throw new ApiError(403, 'Campaign not found or access denied');
>>>>>>> origin/prajna
    }

    const selectedCreatorIds = campaign.selectedCreators || [];

    await Campaign.deleteOne({ _id: id });

    if (selectedCreatorIds.length > 0) {
      await influencerService.cleanupOrphanInfluencersForTeam(teamId, selectedCreatorIds);
    }

    return true;
  },

  async getMetrics(userId = null, teamId = null) {
    try {
      if (mongoose.connection.readyState === 1) {
        const filter = { status: 'active' };
        if (teamId) filter.teamId = teamId;
        else if (userId) filter.user = userId;

        const activeCount = await Campaign.countDocuments(filter);
        const teamCampaigns = await Campaign.find(filter);
        const persistedCreatorsCount = teamId ? await Influencer.countDocuments({ teamId }) : 0;

        let totalReachVal = 0;
        teamCampaigns.forEach((c) => {
          const reachStr = (c.reach || '0M').replace('M', '');
          totalReachVal += parseFloat(reachStr) || 0;
        });

        return {
          activeCampaigns: activeCount,
          campaignsGrowth: activeCount > 0 ? '+18.5%' : '0%',
          totalReach: `${totalReachVal.toFixed(1)}M`,
          reachGrowth: totalReachVal > 0 ? '+24.2%' : '0%',
          avgRoi: activeCount > 0 ? '4.8x' : '0.0x',
          roiGrowth: activeCount > 0 ? '+0.6x' : '0.0x',
          aiMatchedCreators: persistedCreatorsCount,
          matchRate: persistedCreatorsCount > 0 ? '96.8%' : '0%',
        };
      }
    } catch (e) {
      console.error('[campaignService.getMetrics] Error:', e.message);
    }

    return {
      activeCampaigns: 0,
      campaignsGrowth: '0%',
      totalReach: '0.0M',
      reachGrowth: '0%',
      avgRoi: '0.0x',
      roiGrowth: '0.0x',
      aiMatchedCreators: 0,
      matchRate: '0%',
    };
  },
};
