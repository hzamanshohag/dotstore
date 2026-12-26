
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-guard";

export async function GET() {
  try {
    const authUser = await requireRole(["admin"]);

    if (!authUser) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized or access denied",
        },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Welcome to Admin Dashboard",
      user: authUser,
    });
  } catch (error) {
    console.error("ADMIN DASHBOARD ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}
