
import { connectDB } from "@/lib/mongodb";
import { changePasswordSchema } from "@/validations/user.schema";
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import mongoose from "mongoose";
import { changeUserPassword } from '@/services/user.service';

export async function PATCH(req: NextRequest) {
  try {
    await connectDB();

    const body = await req.json();

    const validatedData = changePasswordSchema.parse(body);

    // Temporary: Get user ID from request body
    const userId = body.userId;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid user ID",
        },
        { status: 400 }
      );
    }

    const result = await changeUserPassword(
      userId,
      validatedData.currentPassword,
      validatedData.newPassword
    );

    return NextResponse.json({
      success: true,
      message: result.message,
    });

  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: error.flatten(),
        },
        { status: 400 }
      );
    }

    if (error instanceof Error) {
      if (error.message === "USER_NOT_FOUND") {
        return NextResponse.json(
          {
            success: false,
            message: "User not found",
          },
          { status: 404 }
        );
      }

      if (error.message === "INVALID_CURRENT_PASSWORD") {
        return NextResponse.json(
          {
            success: false,
            message: "Current password is incorrect",
          },
          { status: 400 }
        );
      }
    }

    console.error("CHANGE PASSWORD ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to change password",
      },
      { status: 500 }
    );
  }
}
