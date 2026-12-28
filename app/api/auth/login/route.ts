
import { connectDB } from "@/lib/mongodb";
import { loginUser } from "@/services/user.service";
import { loginSchema } from "@/validations/user.schema";
import { generateToken } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const body = await req.json();

    const validatedData = loginSchema.parse(body);

    const user = await loginUser(
      validatedData.identifier,
      validatedData.password
    );

        // Only active users can log in
    if (user.status !== "active") {
      const messages: Record<string, string> = {
        pending: "Your account is pending approval.",
        inactive: "Your account is inactive. Please contact support.",
        suspended: "Your account has been suspended. Please contact support.",
      };

      return NextResponse.json(
        {
          success: false,
          message:
            messages[user.status] ||
            "Your account is not allowed to log in.",
        },
        { status: 403 }
      );
    }

    // Generate NEW JWT on every successful login
    const token = await generateToken(
      user._id,
      user.role
    );

    const response = NextResponse.json({
      success: true,
      message: "Login successful",
      data: user,
    });

    response.cookies.set({
      name: "auth_token",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 90, // 90 days
    });

    return response;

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
      if (error.message === "INVALID_CREDENTIALS") {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid phone/email or password",
          },
          { status: 401 }
        );
      }

      if (error.message === "ACCOUNT_INACTIVE") {
        return NextResponse.json(
          {
            success: false,
            message: "Account is inactive. Please contact support.",
          },
          { status: 403 }
        );
      }

      if (error.message === "ACCOUNT_BANNED") {
        return NextResponse.json(
          {
            success: false,
            message: "Account is banned. Please contact support.",
          },
          { status: 403 }
        );
      }
    }

    console.error("LOGIN ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Login failed",
      },
      { status: 500 }
    );
  }
}
