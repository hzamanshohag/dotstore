
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth-guard";
import { connectDB } from "@/lib/mongodb";
import { getUserById } from "@/services/user.service";

import ProfileForm from "./ProfileForm";

export const metadata = {
  title: "My Profile | DotStore",
};

async function ProfileContent() {
  // Wait for an actual request before accessing dynamic data
  await connection();

  // Connect database
  await connectDB();

  // Get authenticated user from JWT cookie
  const authUser = await getCurrentUser();

  if (!authUser) {
    redirect("/login");
  }

  // Get logged-in user's profile
  const user = await getUserById(authUser.id);

  if (!user) {
    redirect("/login");
  }

  const profile = JSON.parse(JSON.stringify(user));

  return <ProfileForm initialProfile={profile} />;
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand border-t-transparent" />
        </div>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
