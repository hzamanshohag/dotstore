
import "server-only";

import { SignJWT, jwtVerify } from "jose";
import { UserRole } from "@/types/user";

const secret = process.env.JWT_SECRET;

if (!secret) {
  throw new Error("JWT_SECRET is not configured");
}

const JWT_SECRET = new TextEncoder().encode(secret);

// GENERATE JWT
export async function generateToken(
  userId: string,
  role: UserRole
) {
  return new SignJWT({
    userId,
    role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setJti(crypto.randomUUID())
    .setExpirationTime("90d")
    .sign(JWT_SECRET);
}

// VERIFY JWT
export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET, {
      algorithms: ["HS256"],
    });

    return payload;
  } catch (error) {
    console.error("JWT VERIFICATION ERROR:", error);
    return null;
  }
}
