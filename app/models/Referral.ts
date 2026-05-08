import mongoose from 'mongoose';

const referralSchema = new mongoose.Schema({
  referrerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  referredId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'active', 'completed', 'expired'],
    default: 'pending',
  },
  commission: {
    type: Number,
    default: 0,
  },
  completedAt: {
    type: Date,
  },
  expiresAt: {
    type: Date,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update timestamps before saving
referralSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Indexes for faster queries
referralSchema.index({ referrerId: 1, status: 1 });
referralSchema.index({ referredId: 1 });
referralSchema.index({ createdAt: -1 });

export const Referral = mongoose.models.Referral || mongoose.model('Referral', referralSchema); 