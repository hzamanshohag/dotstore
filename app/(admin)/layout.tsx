import AdminDashboardShell from "@/app/components/admin/AdminDashboardShell";
import { requireRole } from "@/lib/auth-guard";
import { connection } from "next/server";
import { ReactNode, Suspense } from "react";

async function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  // Verify admin authentication
  // Inside protected async component
  await connection();
  await requireRole("admin");

  return <AdminDashboardShell>{children}</AdminDashboardShell>;
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--background)]">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[var(--border)] border-t-[var(--primary)]" />

            <p className="mt-4 text-sm text-secondary">
              Verifying admin access...
            </p>
          </div>
        </div>
      }
    >
      <ProtectedAdminLayout>{children}</ProtectedAdminLayout>
    </Suspense>
  );
}
