import mongoose from "mongoose";
import Link from "@/app/models/Link";
import { ManualUser, GoogleUser } from "@/app/models/User";
import Withdrawal from "@/app/models/Withdrawal";
import dbConnect from "@/lib/dbConnect";

export async function syncUserEarningsWithLinks(userId: string) {
  // Try both ManualUser and GoogleUser
  let user = null;
  if (mongoose.Types.ObjectId.isValid(userId)) {
    user = await ManualUser.findById(userId);
  }
  if (!user) {
    user = await GoogleUser.findOne({ googleId: userId });
  }
  if (!user) {
    console.log('[syncUserEarningsWithLinks] No user found for userId:', userId);
    return;
  }

  // Find all links for this user (by string or ObjectId userId)
  const userIdObj = mongoose.Types.ObjectId.isValid(userId) ? new mongoose.Types.ObjectId(userId) : null;
  const links = await Link.find({
    $or: [
      { userId: userId },
      ...(userIdObj ? [{ userId: userIdObj }] : [])
    ]
  });
  const totalEarnings = links.reduce((sum, l) => sum + (l.earnings || 0), 0);

  // Find all completed withdrawals for this user
  const withdrawals = await Withdrawal.find({ userId: userId, status: { $in: ["pending", "processing", "completed"] } });
  const totalWithdrawn = withdrawals.reduce((sum, w) => sum + (w.amount || 0), 0);

  console.log('[syncUserEarningsWithLinks] userId:', userId);
  console.log('[syncUserEarningsWithLinks] links found:', links.length);
  console.log('[syncUserEarningsWithLinks] totalEarnings:', totalEarnings);
  console.log('[syncUserEarningsWithLinks] totalWithdrawn:', totalWithdrawn);
  console.log('[syncUserEarningsWithLinks] user before update:', user.earnings, user.balance);

  user.earnings = totalEarnings;
  user.balance = totalEarnings - totalWithdrawn;
  await user.save();

  console.log('[syncUserEarningsWithLinks] user after update:', user.earnings, user.balance);
}

export async function authenticateApiKey(authHeader: string | null) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const apiKey = authHeader.substring(7);
  await dbConnect();
  const manualUser = await ManualUser.findOne({ apiKey });
  if (manualUser) return manualUser;
  const googleUser = await GoogleUser.findOne({ apiKey });
  if (googleUser) return googleUser;
  return null;
} 