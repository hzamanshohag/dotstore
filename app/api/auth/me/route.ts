
import { NextResponse, connection } from "next/server";
import { getCurrentUser } from "@/lib/auth-guard";

export async function GET() {
  // Must execute outside try/catch.
  await connection();

  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Please login first.",
        },
        { status: 401 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Profile fetched successfully.",
        data: user,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("GET PROFILE ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch profile.",
      },
      { status: 500 }
    );
  }
}
