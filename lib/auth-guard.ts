import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import { UserRole } from "@/types/user";
import User from "@/models/User";

export interface AuthUser {
  userId: string;
  role: UserRole;
}

// Verify JWT and get authenticated user
export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) return null;

    const payload = await verifyToken(token);

    if (
      typeof payload.userId !== "string" ||
      typeof payload.role !== "string"
    ) {
      return null;
    }

    // Verify current user status and role from database
    const user = await User.findById(payload.userId)
      .select("role status")
      .lean();

    if (!user || user.status !== "active") {
      return null;
    }

    // Prevent access if role changed after JWT creation
    if (user.role !== payload.role) {
      return null;
    }

    return {
      userId: user._id.toString(),
      role: user.role,
    };
  } catch {
    return null;
  }
}

// Protected route: Any authenticated active user
export async function requireAuth(): Promise<AuthUser | null> {
  return await getCurrentUser();
}

// Role-based protected route
export async function requireRole(
  allowedRoles: UserRole[]
): Promise<AuthUser | null> {
  const user = await getCurrentUser();

  if (!user) return null;

  if (!allowedRoles.includes(user.role)) {
    return null;
  }

  return user;
}
