import mongoose from 'mongoose';

const influencerSchema = new mongoose.Schema(
  {
    teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, required: false },
    name: { type: String, required: true },
    handle: { type: String, required: true },
    avatar: { type: String, default: '' },
    platform: { type: String, enum: ['Instagram', 'YouTube', 'TikTok', 'Twitter / X'], default: 'YouTube' },
    niche: { type: String, required: true, default: 'General' },
    followers: { type: String, default: '0' },
    followersCount: { type: Number, default: 0 },
    engagementRate: { type: Number, default: 0 },
    matchScore: { type: Number, default: 90 },
    location: { type: String, default: 'Global' },
    verified: { type: Boolean, default: true },
    estimatedCpe: { type: String, default: '$0.10' },
    authenticityScore: { type: Number, default: null },
    rates: {
      post: { type: String, default: '$2,000' },
      reel: { type: String, default: '$3,500' },
      story: { type: String, default: '$800' },
    },
    demographics: {
      age: [{ group: String, pct: Number }],
      gender: { male: Number, female: Number, other: Number },
      topLocations: [String],
    },

    // YouTube Data API v3 specific fields
    platformId: { type: String, default: '' },
    channelId: { type: String, index: true },
    subscribers: { type: Number, default: 0 },
    totalViews: { type: Number, default: 0 },
    videoCount: { type: Number, default: 0 },
    averageViews: { type: Number, default: 0 },
    averageLikes: { type: Number, default: 0 },
    averageComments: { type: Number, default: 0 },
    categoryMatch: { type: Boolean, default: false },
    productDomainMatch: { type: Boolean, default: true },
    productDomain: { type: String, default: '' },
    nicheConfidence: { type: Number, default: 0 },
    matchedKeywords: [{ type: String }],
    // Public Contact Information
    instagramUrl: { type: String, default: null },
    instagramHandle: { type: String, default: null },
    businessEmail: { type: String, default: null },

    dataSource: { type: String, default: 'youtube_api' },
    lastUpdated: { type: Date, default: Date.now },

    // Lifecycle Status: 'compared' (temporary in comparison), 'selected' (persisted in campaign), 'removed' (removed)
    comparisonStatus: {
      type: String,
      enum: ['compared', 'selected', 'removed'],
      default: 'selected',
    },
  },
  { timestamps: true }
);

influencerSchema.index({ teamId: 1, platform: 1, channelId: 1 }, { unique: false });

export const Influencer = mongoose.model('Influencer', influencerSchema);
