
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth-guard";
import WholesaleAddressClient from "./AddressClient";

async function WholesaleAddressContent() {
  await connection();

  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "wholesale") {
    redirect("/login");
  }

  return <WholesaleAddressClient userId={user.id} />;
}

export default function WholesaleAddressesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[350px] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand border-t-transparent" />
        </div>
      }
    >
      <WholesaleAddressContent />
    </Suspense>
  );
}
