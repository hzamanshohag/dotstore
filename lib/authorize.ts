
import "server-only";

import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/auth-guard";

export async function authorize(role: string = "admin") {
  const user = await getApiUser();

  if (!user) {
    return {
      authorized: false as const,
      response: NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Please login first.",
        },
        { status: 401 }
      ),
    };
  }

  if (user.role !== role) {
    return {
      authorized: false as const,
      response: NextResponse.json(
        {
          success: false,
          message: `${role} access required.`,
        },
        { status: 403 }
      ),
    };
  }

  return {
    authorized: true as const,
    user,
  };
}
