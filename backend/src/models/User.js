import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    googleId: { type: String, default: null, index: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, default: null },
    name: { type: String, required: true, trim: true },
    companyName: { type: String, default: '' },
    brandName: { type: String, default: '' },
    avatar: { type: String, default: '' },
    provider: { type: String, default: 'local' },
    linkedGoogle: { type: Boolean, default: false },
    linkedEmail: { type: Boolean, default: true },
    isProfileComplete: { type: Boolean, default: true },
    website: { type: String, default: '' },
    industry: { type: String, default: '' },
    companySize: { type: String, default: '' },
    role: {
      type: String,
      enum: ['owner', 'brand_manager', 'super_admin', 'admin', 'manager', 'analyst', 'viewer'],
      default: 'owner',
    },
    brandId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // points to owner user
    isEmailVerified: { type: Boolean, default: false },
    lastLogin: { type: Date, default: Date.now },
    resetPasswordToken: { type: String, default: null },
    resetPasswordExpire: { type: Date, default: null },
  },
  { timestamps: true }
);

// Synchronize companyName and brandName
userSchema.pre('save', function (next) {
  if (this.companyName && !this.brandName) {
    this.brandName = this.companyName;
  } else if (this.brandName && !this.companyName) {
    this.companyName = this.brandName;
  }
  // If user is owner or brand manager without brandId, set brandId to self
  if (!this.brandId && ['owner', 'brand_manager', 'super_admin'].includes(this.role)) {
    this.brandId = this._id;
  }
  next();
});

export const User = mongoose.model('User', userSchema);
