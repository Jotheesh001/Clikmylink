import { ManualUser, GoogleUser } from "@/app/models/User";
import dbConnect from "@/lib/dbConnect";
import mongoose from "mongoose";

/**
 * Credits 10% commission to the referrer when a referred user performs a qualifying action.
 * @param referredUserId The ObjectId or string of the referred user.
 * @param amount The amount spent/earned by the referred user.
 */
export async function creditReferralCommission(referredUserId: mongoose.Types.ObjectId | string, amount: number) {
  await dbConnect();

  // 1. Find the referred user (manual or google)
  const referredUser =
    (await ManualUser.findById(referredUserId)) ||
    (await GoogleUser.findById(referredUserId));
  if (!referredUser || !referredUser.referredBy) return;

  // 2. Find the referrer by referralCode
  const referrer =
    (await ManualUser.findOne({ referralCode: referredUser.referredBy })) ||
    (await GoogleUser.findOne({ referralCode: referredUser.referredBy }));
  if (!referrer) return;

  // 3. Calculate commission (10%)
  const commission = Math.round(amount * 0.10);

  // 4. Update referrer's earnings and balance
  await referrer.updateOne({
    $inc: { earnings: commission, balance: commission }
  });

  // 5. Log the bonus for transparency
  await mongoose.connection.collection("referralBonuses").insertOne({
    referrerId: referrer._id,
    referredUserId: referredUser._id,
    amountSpent: amount,
    commissionEarned: commission,
    date: new Date()
  });
} 