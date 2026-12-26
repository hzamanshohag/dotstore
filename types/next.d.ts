import type { UserRole } from "@/types/user";

declare module "next/server" {
  interface NextRequest {
    user?: {
      userId: string;
      role: UserRole;
    };
  }
}

export {};
