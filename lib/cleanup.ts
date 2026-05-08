import connectToDatabase from "./mongodb";
import { User } from "@/models/User";
import { ResetOTP } from "@/models/ResetOTP";

const MAX_RETRIES = 3;
const RETRY_DELAY = 5000; // 5 seconds

async function retryOperation<T>(operation: () => Promise<T>, retries = MAX_RETRIES): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (retries > 0) {
      console.log(`Operation failed, retrying in ${RETRY_DELAY/1000} seconds... (${retries} retries left)`);
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
      return retryOperation(operation, retries - 1);
    }
    throw error;
  }
}

export async function deleteExpiredUnverifiedUsers() {
  try {
    await retryOperation(async () => {
      await connectToDatabase();
      console.log("Connected to MongoDB successfully");

      const result = await User.deleteMany({
        verified: false,
        createdAt: { $lt: new Date(Date.now() - 24 * 60 * 60 * 1000) }
      });

      console.log(`Deleted ${result.deletedCount} expired unverified users`);
    });
  } catch (error) {
    console.error("Error deleting expired unverified users:", error);
    if (error instanceof Error) {
      console.error("Error details:", error.message);
      console.error("Stack trace:", error.stack);
    }
  }
}

export async function deleteExpiredOTPs() {
  try {
    await retryOperation(async () => {
      await connectToDatabase();
      console.log("Connected to MongoDB successfully");

      const result = await ResetOTP.deleteMany({
        expires: { $lt: new Date() }
      });

      console.log(`Deleted ${result.deletedCount} expired OTPs`);
    });
  } catch (error) {
    console.error("Error deleting expired OTPs:", error);
    if (error instanceof Error) {
      console.error("Error details:", error.message);
      console.error("Stack trace:", error.stack);
    }
  }
} 