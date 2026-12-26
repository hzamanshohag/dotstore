
import { connectDB } from "@/lib/mongodb";
import { changePasswordSchema } from "@/validations/user.schema";
import { changeUserPassword } from "@/services/user.service";
import { requireRole } from "@/lib/auth-guard";

import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

export async function PATCH(req: NextRequest) {
  try {
    await connectDB();

    // Verify JWT and get authenticated user
    const authUser = await requireRole([
      "admin",
      "user",
      "wholesale",
    ]);

    if (!authUser) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Please login first.",
        },
        { status: 401 }
      );
    }

    const body = await req.json();

    const validatedData = changePasswordSchema.parse(body);

    // Get user ID from verified JWT, not request body
    const result = await changeUserPassword(
      authUser.userId,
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
