import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import dbConnect from '../lib/db';
import { Document } from 'mongoose';

interface ManualUserDoc extends Document {
  referralCode?: string;
  updatedAt?: Date;
  password?: string;
  isModified: (field: string) => boolean;
}

// Function to generate a unique referral code
async function generateUniqueReferralCode() {
  let referralCode: string;
  let isUnique = false;
  
  while (!isUnique) {
    // Generate 8-character alphanumeric code
    referralCode = crypto.randomBytes(4).toString('hex').toUpperCase();
    
    // Check if code already exists
    const existingUser = await mongoose.model('User').findOne({ referralCode });
    if (!existingUser) {
      isUnique = true;
    }
  }
  
  return referralCode!;
}

// Base user schema with common fields
const baseUserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  profilePicture: {
    type: String,
  },
  bio: {
    type: String,
  },
  apiKey: {
    type: String,
  },
  referralCode: {
    type: String,
  },
  referredBy: {
    type: String,
  },
  earnings: {
    type: Number,
    default: 0,
  },
  balance: {
    type: Number,
    default: 0,
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
  },
  isEmailVerified: {
    type: Boolean,
    default: false,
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

// Schema for manual signup users
const manualUserSchema = new mongoose.Schema({
  ...baseUserSchema.obj,
  password: {
    type: String,
    required: true,
    select: false,
    validate: {
      validator: function(val: string): boolean {
        return val.length >= 6;
      },
      message: 'Password must be at least 6 characters'
    }
  },
  verificationToken: {
    type: String,
    required: false,
  },
  expiresAt: {
    type: Date,
    required: false,
  },
});

// Schema for Google signup users
const googleUserSchema = new mongoose.Schema({
  ...baseUserSchema.obj,
  googleId: {
    type: String,
    required: true,
    unique: true,
  },
});

// Helper function to find user by email in either collection
export async function findUserByEmail(email: string) {
  await dbConnect();
  const manualUser = await ManualUser.findOne({ email }).select('+password +referralCode +updatedAt');
  if (manualUser) {
    return { user: manualUser, userType: 'manual' as const };
  }

  const googleUser = await GoogleUser.findOne({ email });
  if (googleUser) {
    return { user: googleUser, userType: 'google' as const };
  }

  return null;
}

// Create models
export const ManualUser = mongoose.models.ManualUser || mongoose.model('ManualUser', manualUserSchema);
export const GoogleUser = mongoose.models.GoogleUser || mongoose.model('GoogleUser', googleUserSchema);

// Generate referral code before saving
manualUserSchema.pre('save', async function(next) {
  const self = this as ManualUserDoc;
  try {
    // Generate referral code if not exists
    if (!self.referralCode) {
      const code = await generateUniqueReferralCode();
      self.referralCode = code;
    }

    // Hash password if modified
    if (self.isModified('password')) {
      const salt = await bcrypt.genSalt(10);
      self.password = await bcrypt.hash(self.password ?? '', salt);
    }
    
    self.updatedAt = new Date();
    next();
  } catch (error: any) {
    next(error);
  }
});

googleUserSchema.pre('save', async function(next) {
  const self = this as any;
  try {
    // Generate referral code if not exists
    if (!self.referralCode) {
      const code = await generateUniqueReferralCode();
      self.referralCode = code;
    }
    self.updatedAt = new Date();
    next();
  } catch (error: any) {
    next(error);
  }
});

// Method to compare password
manualUserSchema.methods.comparePassword = async function(candidatePassword: string) {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

// Define indexes separately to avoid duplicates
manualUserSchema.index({ email: 1 }, { unique: true });
manualUserSchema.index({ referralCode: 1 }, { unique: true });
manualUserSchema.index({ apiKey: 1 }, { unique: true });

export default mongoose.models.User || mongoose.model('User', manualUserSchema); 