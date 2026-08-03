import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    action: { type: String, required: true }, // e.g., 'login', 'register', 'invite_sent', 'invite_accepted', 'role_changed', 'password_changed', 'campaign_created'
    entity: { type: String, required: true }, // e.g., 'user', 'teamInvitation', 'campaign'
    entityId: { type: mongoose.Schema.Types.ObjectId, refPath: 'entity' },
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // user who performed the action
    details: { type: Object }, // additional data, free-form
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);
