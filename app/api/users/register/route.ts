import { connectDB } from "@/lib/mongodb";
import { createUser } from "@/services/user.service";
import { createUserSchema } from "@/validations/user.schema";
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

// CREATE USER
export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const body = await req.json();

    const validatedData = createUserSchema.parse(body);

    const user = await createUser(validatedData);

    return NextResponse.json(
      {
        success: true,
        message: "User created successfully",
        data: user,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("CREATE USER ERROR:", error);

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

    if (error instanceof Error && "code" in error && error.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          message: "Email or phone already exists",
        },
        { status: 409 },
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create user",
      },
      { status: 500 },
    );
  }
}
