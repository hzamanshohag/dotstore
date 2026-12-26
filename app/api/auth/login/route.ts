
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
            message: "Your account is inactive or suspended",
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
