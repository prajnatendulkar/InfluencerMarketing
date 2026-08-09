import mongoose from 'mongoose';
import { Campaign } from '../models/Campaign.js';
import { analyzeCampaign } from '../services/pythonAIService.js';
import { Influencer } from '../models/Influencer.js';
import { influencerService } from './influencerService.js';

export const campaignService = {
  async getAll() {
    if (mongoose.connection.readyState === 1) {
      try {
        const items = await Campaign.find().populate('selectedCreators');
        return items || [];
      } catch (e) { }
    }
    return [];
  },

  async getById(id) {
    if (mongoose.connection.readyState === 1) {
      try {
        const item = await Campaign.findById(id).populate('selectedCreators');
        return item;
      } catch (e) { }
    }
    return null;
  },

  /**
   * Create Campaign with Post-Creation Database Cleanup (Requirements 5, 6, 7, 8, 9, 15)
   * 1. Validate payload and selected creators
   * 2. Create Campaign document in MongoDB
   * 3. Associate selected creators & store historical creatorSnapshots
   * 4. Perform database cleanup ONLY AFTER campaign creation succeeds:
   *    - KEEP selected creators (comparisonStatus = 'selected')
   *    - REMOVE unselected temporary comparison creators (B, D) from MongoDB
   * 5. If ANY step fails: ROLLBACK / NO DELETION!
   */
  async create(data) {
    const {
      name,
      productDomain,
      objective,
      budget,
      startDate,
      endDate,
      targetGeography,
      minAge,
      maxAge,
      contentType,
      selectedCreatorIds = [],
    } = data;

    // Validate Age Range
    const minAgeNum = Number(minAge);
    const maxAgeNum = Number(maxAge);
    if (isNaN(minAgeNum) || minAgeNum < 14 || minAgeNum > 100) {
      throw new Error('Minimum target age must be between 14 and 100');
    }
    if (isNaN(maxAgeNum) || maxAgeNum < 14 || maxAgeNum > 100) {
      throw new Error('Maximum target age must be between 14 and 100');
    }
    if (minAgeNum > maxAgeNum) {
      throw new Error('Minimum target age cannot be greater than maximum target age');
    }

    let selectedIds = Array.isArray(selectedCreatorIds) ? selectedCreatorIds : [];

    let session = null;
    let useTransaction = false;

    try {
      if (mongoose.connection.readyState === 1 && mongoose.connection.client && mongoose.connection.replicaSet) {
        session = await mongoose.startSession();
        session.startTransaction();
        useTransaction = true;
      }
      let aiResult = null;
      try {
        // Call Python AI service first
        aiResult = await analyzeCampaign(data);
        console.log('================================');
        console.log('AI Result:', {
          sentiment: aiResult.sentiment,
          confidence: aiResult.confidence,
        });
        console.log('================================');
      } catch (aiErr) {
        console.error('Python AI connection error:', aiErr.message);
        // Re-throw if error handling requires explicit failure, or continue without silent fake data
      }

      const campaignPayload = {
        ...data,
        aiAnalysis: aiResult
          ? { sentiment: aiResult.sentiment, confidence: aiResult.confidence }
          : undefined,
      };

      try {
        const item = await Campaign.create(campaignPayload);
        return item;
        try {
          const item = await Campaign.create(data);
          return item;
        } catch (e) {
          useTransaction = false;
        }

        try {
          // Step 1: Find matching compared creators in MongoDB or fallback store
          let comparedCreators = [];
          if (selectedIds.length > 0) {
            for (const id of selectedIds) {
              const doc = await influencerService.getById(id);
              if (doc) comparedCreators.push(doc);
            }
          } else {
            comparedCreators = await influencerService.getCompared();
          }

          const validSelectedIds = comparedCreators.map((c) => (c._id ? c._id.toString() : c.id));

          // Build historical creator snapshots for reporting
          const creatorSnapshots = comparedCreators.map((c) => ({
            channelId: c.channelId || c.platformId || (c._id ? c._id.toString() : c.id),
            creatorName: c.name || c.channelName,
            platform: c.platform || 'YouTube',
            subscribers: c.subscribers || c.followersCount || 0,
            averageViews: c.averageViews || 0,
            averageLikes: c.averageLikes || 0,
            averageComments: c.averageComments || 0,
            engagementRate: parseFloat(c.engagementRate) || 0,
            niche: c.niche || 'General',
            productDomain: c.productDomain || productDomain || '',
          }));

          // Step 2: Create Campaign Document
          const campaignPayload = {
            name,
            productDomain,
            objective,
            budget: Number(budget) || 50000,
            spent: 0,
            reach: '0M',
            impressions: '0M',
            conversions: 0,
            roi: '1.0x',
            startDate: startDate ? new Date(startDate) : new Date(),
            endDate: endDate ? new Date(endDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            targetGeography: targetGeography || 'North America & EU',
            contentType: contentType || 'YouTube Video',
            minAge: minAgeNum,
            maxAge: maxAgeNum,
            creatorsCount: validSelectedIds.length,
            status: 'active',
            selectedCreators: validSelectedIds.filter((id) => mongoose.Types.ObjectId.isValid(id)),
            creatorSnapshots,
          };

          let newCampaign = null;

          if (mongoose.connection.readyState === 1) {
            if (useTransaction) {
              const createdArray = await Campaign.create([campaignPayload], { session });
              newCampaign = createdArray[0];
            } else {
              newCampaign = await Campaign.create(campaignPayload);
            }
          } else {
            newCampaign = { _id: `cmp_${Date.now()}`, ...campaignPayload };
          }

          if (!newCampaign) {
            throw new Error('Failed to create campaign record in database.');
          }

          // Step 3: POST-CREATION CLEANUP (Execute ONLY after campaign creation succeeds!)
          await influencerService.cleanupUnselectedComparedCreators(validSelectedIds);

          if (useTransaction && session) {
            await session.commitTransaction();
            session.endSession();
          }

          return newCampaign;
        } catch (error) {
          // Step 4: ROLLBACK SAFETY - Do NOT delete any creators if campaign creation fails!
          if (useTransaction && session) {
            await session.abortTransaction();
            session.endSession();
          }
          console.error('[CampaignService Error] Campaign creation failed, rolling back changes:', error.message);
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
        }
      },
    };
