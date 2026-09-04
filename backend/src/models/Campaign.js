import mongoose from 'mongoose';

const campaignSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    productDomain: { type: String, required: true },
    creatorNiche: { type: String, default: 'All Niches' },
    creatorLocation: { type: String, default: 'Any Location' },
    objective: { type: String, required: true },
    status: { type: String, enum: ['draft', 'active', 'completed', 'paused'], default: 'active' },
    budget: { type: Number, required: true },
    spent: { type: Number, default: 0 },
    reach: { type: String, default: '0M' },
    impressions: { type: String, default: '0M' },
    conversions: { type: Number, default: 0 },
    roi: { type: String, default: '1.0x' },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    targetGeography: { type: String, default: 'North America' },
    contentType: { type: String, default: 'YouTube Videos and Shorts' },
    minAge: { type: Number, min: 14, max: 100, default: 14 },
    maxAge: { type: Number, min: 14, max: 100, default: 100 },
    creatorsCount: { type: Number, default: 0 },
    progress: { type: Number, default: 0 },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },

    // References to selected Influencer MongoDB documents
    selectedCreators: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Influencer',
      },
    ],

    // Historical creator snapshot metrics preserved at campaign creation
    creatorSnapshots: [
      {
        channelId: String,
        creatorName: String,
        platform: String,
        subscribers: Number,
        averageViews: Number,
        averageLikes: Number,
        averageComments: Number,
        engagementRate: Number,
        niche: String,
        productDomain: String,
        instagramUrl: String,
        instagramHandle: String,
        businessEmail: String,
      },
    ],
    aiAnalysis: {
      sentiment: { type: String },
      confidence: { type: Number }
    }
  },
  { timestamps: true }
);

export const Campaign = mongoose.model('Campaign', campaignSchema);
