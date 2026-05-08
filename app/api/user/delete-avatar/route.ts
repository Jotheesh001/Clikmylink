import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import { ManualUser, GoogleUser, findUserByEmail } from "@/app/models/User";
import { cloudinary } from "@/lib/cloudinary";
import type { UploadApiResponse, UploadApiErrorResponse } from "cloudinary";

export async function DELETE() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    await dbConnect();

    const userResult = await findUserByEmail(session.user.email);
    
    if (!userResult) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // If user has an avatar in Cloudinary, delete it
    if (userResult.user.profilePicture) {
      try {
        // Extract public_id from the Cloudinary URL
        const urlParts = userResult.user.profilePicture.split('/');
        const publicId = urlParts[urlParts.length - 1].split('.')[0];
        
        // Delete the image from Cloudinary
        await new Promise((resolve, reject) => {
          cloudinary.uploader.destroy(publicId, (error: UploadApiErrorResponse | undefined, result: UploadApiResponse | undefined) => {
            if (error) reject(error);
            else resolve(result);
          });
        });
      } catch (error) {
        console.error('Error deleting from Cloudinary:', error);
        // Continue with removing the avatar URL even if Cloudinary deletion fails
      }
    }

    // Update user's profile picture to null
    await ManualUser.updateOne(
      { _id: (userResult.user as any)._id },
      { $unset: { profilePicture: "" } }
    );
    if ((userResult.user as any).googleId) {
      await GoogleUser.updateOne(
        { googleId: (userResult.user as any).googleId },
        { $unset: { profilePicture: "" } }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting avatar:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 