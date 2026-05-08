import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import Announcement from "@/app/models/Announcement";
import User from "@/app/models/User"; // To get the admin's ID
import mongoose from "mongoose";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const body = await req.json();
    const { title, content } = body;

    if (!title || !content) {
      return NextResponse.json({ error: "Title and content are required" }, { status: 400 });
    }

    // Get the admin user's actual MongoDB _id
    let adminUser = null;
    if (session.user.id && mongoose.Types.ObjectId.isValid(session.user.id)) {
      adminUser = await User.findById(session.user.id);
    } else if (session.user.email) {
      adminUser = await User.findOne({ email: session.user.email });
    }

    if (!adminUser) {
      return NextResponse.json({ error: "Admin user not found" }, { status: 404 });
    }

    const announcement = await Announcement.create({
      title,
      content,
      author: adminUser._id,
    });

    return NextResponse.json({
      message: "Announcement created successfully",
      announcement,
    }, { status: 201 });
  } catch (error: any) {
    console.error("Error creating announcement:", error);
    return NextResponse.json(
      { error: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    await dbConnect();

    const announcements = await Announcement.find({})
      .sort({ createdAt: -1 })
      .populate('author', 'name email'); // Populate author details

    return NextResponse.json({ announcements });
  } catch (error: any) {
    console.error("Error fetching announcements:", error);
    return NextResponse.json(
      { error: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
} 