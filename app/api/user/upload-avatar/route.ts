import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import { ManualUser, GoogleUser, findUserByEmail } from "@/app/models/User";
import { cloudinary } from "@/lib/cloudinary";

interface CloudinaryResponse {
  secure_url: string;
  [key: string]: any;
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("avatar") as File;

    if (!file) {
      return NextResponse.json(
        { error: "No file uploaded" },
        { status: 400 }
      );
    }

    // Validate file type
    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "File must be an image" },
        { status: 400 }
      );
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File size must be less than 5MB" },
        { status: 400 }
      );
    }

    // Convert file to base64
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64String = `data:${file.type};base64,${buffer.toString('base64')}`;

    // Upload to Cloudinary
    const uploadResponse = await new Promise<CloudinaryResponse>((resolve, reject) => {
      cloudinary.uploader.upload(
        base64String,
        {
          folder: "avatars",
          resource_type: "auto",
          transformation: [
            { width: 400, height: 400, crop: "fill" },
            { quality: "auto" },
            { fetch_format: "auto" }
          ]
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result as CloudinaryResponse);
        }
      );
    });

    if (!uploadResponse || !uploadResponse.secure_url) {
      throw new Error('Failed to upload to Cloudinary');
    }

    const avatarUrl = uploadResponse.secure_url;

    await dbConnect();

    const userResult = await findUserByEmail(session.user.email);
    
    if (!userResult) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Update user's profile picture
    await ManualUser.updateOne(
      { _id: (userResult.user as any)._id },
      { $set: { profilePicture: avatarUrl } }
    );
    if ((userResult.user as any).googleId) {
      await GoogleUser.updateOne(
        { googleId: (userResult.user as any).googleId },
        { $set: { profilePicture: avatarUrl } }
      );
    }

    return NextResponse.json({ 
      avatarUrl,
      image: avatarUrl
    });
  } catch (error) {
    console.error("Error uploading avatar:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 