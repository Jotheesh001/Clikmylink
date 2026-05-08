import { MongoClient } from 'mongodb';
import crypto from 'crypto';

async function generateUniqueReferralCode(users: any[]): Promise<string> {
  let referralCode = '';
  let isUnique = false;
  
  while (!isUnique) {
    referralCode = crypto.randomBytes(4).toString('hex').toUpperCase();
    isUnique = !users.some(user => user.referralCode === referralCode);
  }
  
  return referralCode;
}

async function backfillReferralCodes() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI is not defined');
    process.exit(1);
  }

  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log('Connected to MongoDB');

    const db = client.db();
    const users = db.collection('users');

    // Find all users without referral codes
    const usersWithoutCodes = await users.find({ referralCode: { $exists: false } }).toArray();
    console.log(`Found ${usersWithoutCodes.length} users without referral codes`);

    // Get all existing referral codes to avoid duplicates
    const existingUsers = await users.find({ referralCode: { $exists: true } }).toArray();
    const existingCodes = new Set(existingUsers.map(user => user.referralCode));

    // Generate and update referral codes
    for (const user of usersWithoutCodes) {
      let referralCode: string;
      do {
        referralCode = await generateUniqueReferralCode(existingUsers);
      } while (existingCodes.has(referralCode));

      existingCodes.add(referralCode);
      
      await users.updateOne(
        { _id: user._id },
        { $set: { referralCode } }
      );
      
      console.log(`Generated referral code ${referralCode} for user ${user.email}`);
    }

    console.log('Finished backfilling referral codes');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await client.close();
  }
}

backfillReferralCodes(); 