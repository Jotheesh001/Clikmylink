import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Admin from "@/app/models/Admin";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const connection = await dbConnect();

    const body = await req.json();
    let { email, password } = body;

    console.log(`Admin login attempt - Email: ${email}`);
    console.log(`Admin login attempt - Password (raw): ${password}`);
    console.log(`Before Admin.findOne - Mongoose connection state: ${mongoose.connection.readyState}`);
    console.log(`Before Admin.findOne - Is Admin model available: ${!!mongoose.models.Admin}`);
    console.log("Registered Mongoose models:", Object.keys(mongoose.models));

    const adminCount = await Admin.countDocuments({});
    console.log(`Admin collection document count: ${adminCount}`);

    // Access the database object from the established connection
    if (!mongoose.connection || !mongoose.connection.db) {
      console.error("Mongoose connection or database not available.");
      return NextResponse.json({ error: "Database connection not established" }, { status: 500 });
    }
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    console.log("Collections in the connected database:", collections.map(c => c.name));

    // Direct MongoDB query to see raw document
    const rawAdminDoc = await db.collection('admin').findOne({});
    console.log("Raw admin document from MongoDB:", JSON.stringify(rawAdminDoc, null, 2));
    console.log(`Admin model is connected to database: ${Admin.db.name}`);

    // Ensure email is lowercased and trimmed for consistent querying
    email = email.toLowerCase().trim();
    console.log(`Querying Admin with lowercased and trimmed email: '${email}'`);
    console.log(`Email from raw admin document: '${rawAdminDoc?.email}'`);

    let adminUser = null;
    try {
      adminUser = await Admin.findOne({ email });
      console.log(`Admin user found (after findOne by email): ${adminUser ? adminUser.email : "None"}`);
      console.log(`Admin.findOne query (by email): { email: "${email}" }`);
    } catch (findError) {
      console.error("Error during Admin.findOne by email:", findError);
    }

    // Test: Try to find by _id from raw document
    if (!adminUser && rawAdminDoc && rawAdminDoc._id) {
      try {
        // Explicitly convert _id to Mongoose ObjectId for findById
        const adminUserById = await Admin.findById(new mongoose.Types.ObjectId(rawAdminDoc._id));
        console.log(`Admin user found (after findById): ${adminUserById ? adminUserById.email : "None"}`);
        if (adminUserById) {
          // If found by ID, assign to adminUser for further processing
          adminUser = adminUserById;
        }
      } catch (findByIdError) {
        console.error("Error during Admin.findById:", findByIdError);
      }
    }

    if (!adminUser) {
      console.log("Admin user not found by Mongoose. Returning invalid credentials.");
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    // If user was found by Mongoose, use its comparePassword method
    const isPasswordValid = await adminUser.comparePassword(password);

    console.log("Password comparison result:", isPasswordValid);

    if (!isPasswordValid) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    // Generate JWT token using adminUser
    const token = jwt.sign(
      { id: adminUser._id, email: adminUser.email, role: adminUser.role },
      process.env.ADMIN_JWT_SECRET!,
      { expiresIn: "1h" } // Token expires in 1 hour
    );

    // Set the token as an HttpOnly cookie
    const response = NextResponse.json({ message: "Login successful", token }, { status: 200 });
    response.cookies.set("admin-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // Use secure in production
      maxAge: 60 * 60, // 1 hour
      path: "/",
    });

    return response;
  } catch (error: any) {
    console.error("Admin login error:", error);
    return NextResponse.json(
      { error: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
} 