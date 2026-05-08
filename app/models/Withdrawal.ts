import mongoose from 'mongoose';

interface IWithdrawal extends mongoose.Document {
  userId: mongoose.Types.ObjectId | string; // ✅ allow string too
  amount: number;
  paymentMethod: 'bhim_upi' | 'bank_transfer' | 'crypto';
  paymentDetails: {
    upiId?: string;
    bankDetails?: {
      accountNumber: string;
      ifscCode: string;
      accountHolderName: string;
      bankName: string;
    };
    cryptoDetails?: {
      address: string;
      coin: 'BTC' | 'ETH' | 'USDT';
    };
  };
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const withdrawalSchema = new mongoose.Schema<IWithdrawal>({
  userId: {
    type: mongoose.Schema.Types.Mixed, // ✅ FIX: allow ObjectId or string
    required: true,
    index: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  paymentMethod: {
    type: String,
    required: true,
    enum: ['bhim_upi', 'bank_transfer', 'crypto'],
  },
  paymentDetails: {
    upiId: String,
    bankDetails: {
      accountNumber: String,
      ifscCode: String,
      accountHolderName: String,
      bankName: String,
    },
    cryptoDetails: {
      address: String,
      coin: {
        type: String,
        enum: ['BTC', 'ETH', 'USDT'],
      },
    },
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'completed'],
    default: 'pending',
  },
  notes: {
    type: String,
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

// Validate payment details before saving
withdrawalSchema.pre('save', function (this: IWithdrawal, next) {
  this.updatedAt = new Date();

  if (this.paymentMethod === 'bhim_upi') {
    if (!this.paymentDetails?.upiId) {
      return next(new Error('UPI ID is required for BHIM UPI payments'));
    }
  }

  if (this.paymentMethod === 'bank_transfer') {
    const bank = this.paymentDetails?.bankDetails;
    if (
      !bank?.accountNumber ||
      !bank?.ifscCode ||
      !bank?.accountHolderName ||
      !bank?.bankName
    ) {
      return next(new Error('All bank details are required for bank transfers'));
    }
  }

  if (this.paymentMethod === 'crypto') {
    const crypto = this.paymentDetails?.cryptoDetails;
    if (!crypto?.address || !crypto?.coin) {
      return next(new Error('Wallet address and cryptocurrency type are required for crypto payments'));
    }
  }

  next();
});

// Indexes for efficient queries
withdrawalSchema.index({ userId: 1, createdAt: -1 });
withdrawalSchema.index({ status: 1 });

export default mongoose.models.Withdrawal || mongoose.model<IWithdrawal>('Withdrawal', withdrawalSchema);
