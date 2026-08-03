import mongoose from 'mongoose';

const analyticsSchema = new mongoose.Schema(
  {
    overallSpend: { type: String, default: '$153,200' },
    totalImpressions: { type: String, default: '61.6M' },
    avgEngagement: { type: String, default: '5.4%' },
    fraudRiskIndex: { type: String, default: '0.8%' },
    reachOverTime: [
      { month: String, reach: Number, spend: Number, roi: Number }
    ],
    platformDistribution: [
      { name: String, value: Number, color: String }
    ],
  },
  { timestamps: true }
);

export const Analytics = mongoose.model('Analytics', analyticsSchema);

const auditLogSchema = new mongoose.Schema(
  {
    user: { type: String, required: true },
    action: { type: String, required: true },
    details: { type: String, required: true },
    ip: { type: String, default: '127.0.0.1' },
    time: { type: String, default: 'Just now' },
  },
  { timestamps: true }
);

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);
