import mongoose from 'mongoose';

const campaignSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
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
    creatorsCount: { type: Number, default: 5 },
    progress: { type: Number, default: 0 },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const Campaign = mongoose.model('Campaign', campaignSchema);
