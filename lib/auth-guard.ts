
import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyToken } from "@/lib/auth";

export type AuthUser = {
  id: string;
  email?: string;
  phone?: string;
  name?: string;
  role: string;
};

export async function getCurrentUser(): Promise<AuthUser | null> {
  // Do not swallow Next.js request/prerender errors here.
  const cookieStore = await cookies();

  const token = cookieStore.get("auth_token")?.value;

  if (!token) {
    return null;
  }

  const decoded = await verifyToken(token);

  if (!decoded || typeof decoded !== "object") {
    return null;
  }

  const payload = decoded as Record<string, unknown>;

  const userId = payload.id ?? payload._id ?? payload.userId;

  if (!userId || typeof payload.role !== "string") {
    return null;
  }

  return {
    id: String(userId),
    email:
      typeof payload.email === "string"
        ? payload.email
        : undefined,
    phone:
      typeof payload.phone === "string"
        ? payload.phone
        : undefined,
    name:
      typeof payload.name === "string"
        ? payload.name
        : undefined,
    role: payload.role,
  };
}

export async function requireAuth(): Promise<AuthUser> {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function requireRole(
  role: string
): Promise<AuthUser> {
  const user = await requireAuth();

  if (user.role !== role) {
    redirect("/");
  }

  return user;
}

export async function requireAnyRole(
  roles: string[]
): Promise<AuthUser> {
  const user = await requireAuth();

  if (!roles.includes(user.role)) {
    redirect("/");
  }

  return user;
}


export async function getApiUser() {
  return await getCurrentUser();
}
