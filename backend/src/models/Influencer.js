import mongoose from 'mongoose';

const influencerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    handle: { type: String, required: true, unique: true },
    avatar: { type: String, default: '' },
    platform: { type: String, enum: ['Instagram', 'YouTube', 'TikTok', 'Twitter / X'], default: 'Instagram' },
    niche: { type: String, required: true },
    followers: { type: String, required: true },
    followersCount: { type: Number, required: true },
    engagementRate: { type: String, required: true },
    matchScore: { type: Number, default: 90 },
    location: { type: String, default: 'San Francisco, CA' },
    verified: { type: Boolean, default: true },
    estimatedCpe: { type: String, default: '$0.10' },
    authenticityScore: { type: String, default: '98.5%' },
    rates: {
      post: { type: String, default: '$2,000' },
      reel: { type: String, default: '$3,500' },
      story: { type: String, default: '$800' },
    },
    demographics: {
      age: [
        { group: String, pct: Number }
      ],
      gender: { male: Number, female: Number, other: Number },
      topLocations: [String],
    },
  },
  { timestamps: true }
);

export const Influencer = mongoose.model('Influencer', influencerSchema);
