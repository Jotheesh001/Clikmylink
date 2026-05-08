import dotenv from 'dotenv';
dotenv.config();

const { MongoClient } = require('mongodb');
import * as nodeCrypto from 'crypto';  // Rename to avoid conflict

async function generateReferralCodes() {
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

    // Generate and update referral codes
    for (const user of usersWithoutCodes) {
      const referralCode = nodeCrypto.randomBytes(4).toString('hex').toUpperCase();

      await users.updateOne(
        { _id: user._id },
        { $set: { referralCode } }
      );

      console.log(`Generated referral code ${referralCode} for user ${user.email}`);
    }

    console.log('Finished generating referral codes');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await client.close();
  }
}

generateReferralCodes();