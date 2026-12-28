import { connection } from "next/server";
import { Suspense } from "react";
import type { ReactNode } from "react";
import { requireRole } from "@/lib/auth-guard";
import UserDashboardShell from "@/app/components/user/UserDashboardShell";

async function ProtectedUserLayout({
  children,
}: {
  children: ReactNode;
}) {
  await connection();
await requireRole("user");

  return <UserDashboardShell>{children}</UserDashboardShell>;
}

export default function UserLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--background)]">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[var(--border)] border-t-[var(--primary)]" />
            <p className="mt-4 text-sm text-secondary">
              Verifying your account...
            </p>
          </div>
        </div>
      }
    >
      <ProtectedUserLayout>{children}</ProtectedUserLayout>
    </Suspense>
  );
}
