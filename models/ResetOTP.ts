import mongoose from 'mongoose';

const resetOTPSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
  },
  otp: {
    type: String,
    required: true,
  },
  expires: {
    type: Date,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Create the model if it doesn't exist, or use the existing one
export const ResetOTP = mongoose.models.ResetOTP || mongoose.model('ResetOTP', resetOTPSchema); 