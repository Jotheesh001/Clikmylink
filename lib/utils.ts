import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import crypto from 'crypto';
import mongoose from 'mongoose';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export async function generateUniqueReferralCode(): Promise<string> {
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
