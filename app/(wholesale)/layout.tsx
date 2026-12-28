
import { Suspense } from "react";
import { connection } from "next/server";
import type { ReactNode } from "react";

import { requireRole } from "@/lib/auth-guard";
import WholesaleDashboardShell from "@/app/components/wholesale/WholesaleDashboardShell";

async function ProtectedWholesaleLayout({
  children,
}: {
  children: ReactNode;
}) {
  // Wait for an actual request before accessing cookies
  await connection();

  // Verify wholesale authentication
  await requireRole("wholesale");

  return (
    <WholesaleDashboardShell>
      {children}
    </WholesaleDashboardShell>
  );
}

export default function WholesaleLayout({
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
              Verifying wholesale account...
            </p>
          </div>
        </div>
      }
    >
      <ProtectedWholesaleLayout>
        {children}
      </ProtectedWholesaleLayout>
    </Suspense>
  );
}
