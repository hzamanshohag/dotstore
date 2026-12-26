
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.SEED_ADMIN_PASSWORD;
    const phone = process.env.SEED_ADMIN_PHONE;

    if (!email || !password || !phone) {
      return NextResponse.json(
        {
          success: false,
          message: "Seed admin environment variables are missing",
        },
        { status: 500 }
      );
    }

    // Check whether an admin already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "User already exists with this email",
        },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = await User.create({
      name: "DotStore Admin",
      email,
      password: hashedPassword,
      phone,
      role: "admin",
      status: "active",
      isEmailVerified: true,
      avatar: "https://i.ibb.co.com/ttdtFnR/default-avatar.png",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Seed admin created successfully",
        admin: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
        },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("Seed admin error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create seed admin",
      },
      { status: 500 }
    );
  }
}
