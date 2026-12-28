
import { requireAnyRole } from "@/lib/auth-guard";
import { connectDB } from "@/lib/mongodb";
import { changeUserPassword } from "@/services/user.service";
import { changePasswordSchema } from "@/validations/user.schema";

import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

export async function PATCH(req: NextRequest) {
  try {
    await connectDB();

    // Authenticate user
    const authUser = await requireAnyRole([
      "admin",
      "user",
      "wholesale",
    ]);

    const body = await req.json();

    // Admin password reset
    if (authUser.role === "admin" && body.userId) {
      const { userId, newPassword } = body;

      if (
        typeof newPassword !== "string" ||
        newPassword.length < 6 ||
        newPassword.length > 12
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Password must be between 6 and 12 characters.",
          },
          { status: 400 },
        );
      }

      const result = await changeUserPassword(
        userId,
        null,
        newPassword,
      );

      return NextResponse.json({
        success: true,
        message: result.message,
      });
    }

    // Validate user / wholesale password change
    const validatedData = changePasswordSchema.parse(body);

    // Change authenticated user's own password
    const result = await changeUserPassword(
      authUser.id,
      validatedData.currentPassword,
      validatedData.newPassword,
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
        { status: 400 },
      );
    }

    if (error instanceof Error) {
      if (error.message === "USER_NOT_FOUND") {
        return NextResponse.json(
          {
            success: false,
            message: "User not found.",
          },
          { status: 404 },
        );
      }

      if (error.message === "INVALID_CURRENT_PASSWORD") {
        return NextResponse.json(
          {
            success: false,
            message: "Current password is incorrect.",
            field: "currentPassword",
          },
          { status: 400 },
        );
      }

      if (error.message === "INVALID_USER_ID") {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid user ID.",
          },
          { status: 400 },
        );
      }
    }

    console.error("CHANGE PASSWORD ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to change password.",
      },
      { status: 500 },
    );
  }
}
