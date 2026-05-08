import mongoose from 'mongoose';

const LinkSchema = new mongoose.Schema({
  userId: {
    type: String,
    ref: 'User',
    required: true,
  },
  originalUrl: {
    type: String,
    required: true,
  },
  shortUrl: {
    type: String,
    required: true,
  },
  alias: {
    type: String,
    sparse: true,
  },
  title: {
    type: String,
  },
  tags: [{
    type: String,
  }],
  clicks: {
    type: Number,
    default: 0,
  },
  isHidden: {
    type: Boolean,
    default: false,
  },
  expiresAt: {
    type: Date,
  },
  clickData: [{
    timestamp: Date,
    ip: String,
    userAgent: String,
    referrer: String,
    country: String,
    device: String,
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
  earnings: {
    type: Number,
    default: 0,
  },
});

// Update the updatedAt timestamp before saving
LinkSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Indexes for faster queries
LinkSchema.index({ userId: 1, createdAt: -1 });
LinkSchema.index({ shortUrl: 1 });
LinkSchema.index({ tags: 1 });
LinkSchema.index({ isHidden: 1 });

export default mongoose.models.Link || mongoose.model('Link', LinkSchema); 