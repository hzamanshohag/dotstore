import { connectDB } from "@/lib/mongodb";
import {
  getUsers,
} from "@/services/user.service";
import { NextResponse } from "next/server";

// GET ALL USERS
export async function GET() {
  try {
    await connectDB();

    const users = await getUsers();

    return NextResponse.json({
      success: true,
      data: users,
    });
  } catch (error) {
    console.error("GET USERS ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch users",
      },
      { status: 500 }
    );
  }
}
