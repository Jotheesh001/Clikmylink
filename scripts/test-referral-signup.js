// Test script for referral signup flow
const mongoose = require('mongoose');
const fetch = require('node-fetch');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/yourdbname';

async function main() {
  // Connect to MongoDB
  await mongoose.connect(MONGODB_URI);
  // Fix import for ManualUser with .ts extension
  const { ManualUser } = require('../app/models/User.ts');
  const ManualUserModel = ManualUser;

  // 1. Find an existing user with a referralCode
  const refUser = await ManualUserModel.findOne({ referralCode: { $exists: true, $ne: null } });
  if (!refUser) {
    console.error('No user with a referralCode found. Please create a user first.');
    process.exit(1);
  }
  console.log('Using referral code:', refUser.referralCode);

  // 2. Register a new user using that referralCode
  const testEmail = `testuser_${Date.now()}@example.com`;
  const response = await fetch('http://localhost:3000/api/auth/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Test User',
      email: testEmail,
      password: 'testpassword',
      referrer: refUser.referralCode,
    }),
  });
  const data = await response.json();
  console.log('Signup response:', data);

  // 3. Find the new user and print their referredBy field
  const newUser = await ManualUserModel.findOne({ email: testEmail });
  if (!newUser) {
    console.error('New user not found in database.');
    process.exit(1);
  }
  console.log('New user referredBy:', newUser.referredBy);
  if (newUser.referredBy) {
    // Check if referredBy matches the referralCode
    if (String(newUser.referredBy) === refUser.referralCode || String(newUser.referredBy) === String(refUser._id)) {
      console.log('Referral assignment: SUCCESS');
    } else {
      console.warn('Referral assignment: referredBy does not match referralCode or userId');
    }
  } else {
    console.warn('Referral assignment: referredBy is empty');
  }

  await mongoose.disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
}); 