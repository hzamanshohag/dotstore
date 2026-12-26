import { connectDB } from "@/lib/mongodb";
import {
  createUser,
  getUsers,
} from "@/services/user.service";
import { createUserSchema } from "@/validations/user.schema";
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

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

