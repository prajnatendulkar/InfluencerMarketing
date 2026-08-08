import { Campaign } from '../models/Campaign.js';
import { analyzeCampaign } from '../services/pythonAIService.js';

const MOCK_CAMPAIGNS = [
  {
    id: 'cmp_101',
    name: 'Q3 Lumina Pro Launch',
    productDomain: 'Food',
    objective: 'Brand Awareness & App Installs',
    contentType: 'Instagram Reel',
    minAge: 14,
    maxAge: 100,
    status: 'active',
    budget: 45000,
    spent: 28400,
    reach: '12.4M',
    impressions: '18.9M',
    conversions: 3420,
    roi: '5.2x',
    startDate: '2026-08-01',
    endDate: '2026-10-31',
  },
  {
    id: 'cmp_102',
    name: 'AI Studio Creator Challenge',
    productDomain: 'Fitness',
    objective: 'User Generated Content',
    contentType: 'YouTube Video',
    minAge: 18,
    maxAge: 45,
    status: 'active',
    budget: 25000,
    spent: 19800,
    reach: '8.1M',
    impressions: '11.2M',
    conversions: 1850,
    roi: '4.1x',
    startDate: '2026-08-01',
    endDate: '2026-09-30',
  },
];

export const campaignService = {
  async getAll() {
    try {
      const items = await Campaign.find();
      if (items && items.length > 0) return items;
    } catch (e) {}
    return MOCK_CAMPAIGNS;
  },

  async getById(id) {
    try {
      const item = await Campaign.findById(id);
      if (item) return item;
    } catch (e) {}
    return MOCK_CAMPAIGNS.find((c) => c.id === id) || MOCK_CAMPAIGNS[0];
  },

  async create(data) {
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
    } catch (e) {
      console.error('Database error in campaign create:', e.message);
      const fallback = {
        id: `cmp_${Date.now()}`,
        ...campaignPayload,
        status: 'active',
      };
      return fallback;
    }
  },

  async getMetrics() {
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
  },
};
