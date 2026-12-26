
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import { UserRole } from "@/types/user";

export async function requireRole(
  allowedRoles: UserRole[]
) {
  const cookieStore = await cookies();

  const token = cookieStore.get("auth_token")?.value;

  if (!token) {
    return null;
  }

  try {
    const payload = await verifyToken(token);

    if (
      typeof payload.userId !== "string" ||
      typeof payload.role !== "string"
    ) {
      return null;
    }

    if (
      !allowedRoles.includes(payload.role as UserRole)
    ) {
      return null;
    }

    return {
      userId: payload.userId,
      role: payload.role as UserRole,
    };
  } catch {
    return null;
  }
}


//Admin-only API-তে ব্যবহার:
// const auth = await requireRole(["admin"]);

// if (!auth) {
//   return NextResponse.json(
//     {
//       success: false,
//       message: "Unauthorized access",
//     },
//     { status: 403 }
//   );
// }
