import mongoose from 'mongoose';

const teamInvitationSchema = new mongoose.Schema(
  {
    brandId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    name: { type: String, required: true },
    role: {
      type: String,
      enum: ['admin', 'manager', 'analyst', 'viewer', 'brand_manager'],
      default: 'viewer',
    },
    token: { type: String, required: true, unique: true },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'expired', 'cancelled'],
      default: 'pending',
    },
    expiresAt: { type: Date, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export const TeamInvitation = mongoose.model('TeamInvitation', teamInvitationSchema);
