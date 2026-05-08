import mongoose from 'mongoose';

const clickSchema = new mongoose.Schema({
  linkId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Link',
    required: true,
  },
  sessionId: {
    type: String,
    required: true,
  },
  userId: {
    type: String,
    ref: 'User',
    required: false,
  },
  ip: {
    type: String,
  },
  userAgent: {
    type: String,
  },
  referrer: {
    type: String,
  },
  country: {
    type: String,
  },
  city: {
    type: String,
  },
  device: {
    type: String,
  },
  browser: {
    type: String,
  },
  os: {
    type: String,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

// Index for faster queries
clickSchema.index({ linkId: 1, sessionId: 1, timestamp: -1 });
clickSchema.index({ userId: 1, timestamp: -1 });

export default mongoose.models.Click || mongoose.model('Click', clickSchema); 