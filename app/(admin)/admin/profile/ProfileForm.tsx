"use client";

import {
  CalendarDays,
  Camera,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import Image from "next/image";
import { FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";

interface Profile {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  avatar?: string;
  status: "pending" | "active" | "inactive" | "suspended";
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface ProfileFormProps {
  initialProfile: Profile;
}

export default function ProfileForm({ initialProfile }: ProfileFormProps) {
  const [profile, setProfile] = useState(initialProfile);

  const [formData, setFormData] = useState({
    name: initialProfile.name || "",
    email: initialProfile.email || "",
    phone: initialProfile.phone || "",
  });
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState(
    initialProfile.avatar || "",
  );
  const [loading, setLoading] = useState(false);

  const handleChange = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };


const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  if (!formData.name.trim()) {
    toast.error("Please enter your name.");
    return;
  }

  if (!formData.email.trim()) {
    toast.error("Please enter your email.");
    return;
  }

  if (!formData.phone.trim()) {
    toast.error("Please enter your phone number.");
    return;
  }

  setLoading(true);

  try {
    // Create FormData
    const payload = new FormData();

    payload.append("name", formData.name.trim());
    payload.append("email", formData.email.trim());
    payload.append("phone", formData.phone.trim());

    // Append avatar only when a new image is selected
    if (avatarFile) {
      payload.append("avatar", avatarFile);
    }

    const response = await fetch(`/api/users/${profile._id}`, {
      method: "PATCH",
      credentials: "include",
      body: payload,
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || "Failed to update profile."
      );
    }

    const updatedUser = result.data;

    setProfile(updatedUser);

    setFormData({
      name: updatedUser.name || "",
      email: updatedUser.email || "",
      phone: updatedUser.phone || "",
    });

    // Update avatar after successful upload
    setAvatarFile(null);
    setAvatarPreview(updatedUser.avatar || "");

    toast.success(
      result.message || "Profile updated successfully!"
    );

  } catch (error) {
    console.error("PROFILE UPDATE ERROR:", error);

    toast.error(
      error instanceof Error
        ? error.message
        : "Something went wrong."
    );
  } finally {
    setLoading(false);
  }
};


  const formattedDate = profile.createdAt
    ? new Date(profile.createdAt).toLocaleDateString("en-BD", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not available";

  const statusStyles: Record<string, string> = {
    active: "bg-green-100 text-green-700",
    pending: "bg-yellow-100 text-yellow-700",
    inactive: "bg-gray-100 text-gray-600",
    suspended: "bg-red-100 text-red-700",
  };

  useEffect(() => {
    return () => {
      if (avatarPreview.startsWith("blob:")) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Only JPG, PNG and WEBP images are allowed.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5 MB.");
      return;
    }

    const previewUrl = URL.createObjectURL(file);

    setAvatarFile(file);
    setAvatarPreview(previewUrl);
  };

  return (
    <div className="min-h-screen bg-[var(--background)] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-bold text-main sm:text-3xl">
            My Profile
          </h1>
          <p className="mt-2 text-sm text-secondary">
            Manage your personal information and account details.
          </p>
        </div>

        {/* Profile Overview */}
        <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="h-28 bg-gradient-to-r from-brand to-brand-dark" />

          <div className="px-5 pb-6 sm:px-8">
            <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                <div className="relative h-24 w-24">
                  <div className="relative h-24 w-24 overflow-hidden rounded-2xl border-4 border-[var(--surface)] bg-brand-light">
                    {avatarPreview ? (
                      <Image
                        src={avatarPreview}
                        alt={profile.name}
                        fill
                        sizes="96px"
                        unoptimized={avatarPreview.startsWith("blob:")}
                        className="object-cover"
                      />
                    ) : (
                      <UserRound className="h-10 w-10 text-brand" />
                    )}
                  </div>

                  <label
                    htmlFor="avatar"
                    className="absolute -bottom-2 -right-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-[var(--surface)] bg-brand text-white shadow-md transition hover:bg-brand-hover"
                  >
                    <Camera size={16} />
                  </label>

                  <input
                    id="avatar"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </div>

                <div className="pb-1">
                  <h2 className="text-xl font-bold text-main">
                    {profile.name}
                  </h2>
                  <p className="text-sm capitalize text-secondary">
                    {profile.role} account
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pb-1">
                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                    statusStyles[profile.status] || "bg-gray-100 text-gray-600"
                  }`}
                >
                  {profile.status}
                </span>
              </div>
            </div>

            <div className="mt-6 grid gap-3 border-t border-[var(--border)] pt-5 sm:grid-cols-3">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-brand-light p-2.5">
                  <CalendarDays className="h-5 w-5 text-brand" />
                </div>
                <div>
                  <p className="text-xs text-secondary">Member Since</p>
                  <p className="text-sm font-semibold text-main">
                    {formattedDate}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-brand-light p-2.5">
                  <Mail className="h-5 w-5 text-brand" />
                </div>
                <div>
                  <p className="text-xs text-secondary">Email Verification</p>
                  <p className="flex items-center gap-1 text-sm font-semibold text-main">
                    {profile.isEmailVerified ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        Verified
                      </>
                    ) : (
                      <>
                        <Clock className="h-4 w-4 text-yellow-600" />
                        Not verified
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-brand-light p-2.5">
                  <Phone className="h-5 w-5 text-brand" />
                </div>
                <div>
                  <p className="text-xs text-secondary">Phone Verification</p>
                  <p className="flex items-center gap-1 text-sm font-semibold text-main">
                    {profile.isPhoneVerified ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        Verified
                      </>
                    ) : (
                      <>
                        <Clock className="h-4 w-4 text-yellow-600" />
                        Not verified
                      </>
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Edit Profile */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-8"
        >
          <div className="mb-7 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-main">
                Personal Information
              </h2>
              <p className="mt-1 text-sm text-secondary">
                Update your personal details below.
              </p>
            </div>

            <div className="hidden rounded-xl bg-brand-light p-3 sm:block">
              <UserRound className="h-6 w-6 text-brand" />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {/* Full Name */}
            <div className="sm:col-span-2">
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-main"
              >
                Full Name
              </label>

              <div className="relative">
                <UserRound className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-brand" />

                <input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  placeholder="Enter your full name"
                  required
                  disabled={loading}
                  className="input-brand h-12 w-full rounded-xl pl-12 pr-4 text-sm outline-none disabled:opacity-60"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-main"
              >
                Email Address
              </label>

              <div className="relative">
                <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-brand" />

                <input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  placeholder="Enter your email"
                  required
                  disabled={loading}
                  className="input-brand h-12 w-full rounded-xl pl-12 pr-4 text-sm outline-none disabled:opacity-60"
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label
                htmlFor="phone"
                className="mb-2 block text-sm font-medium text-main"
              >
                Phone Number
              </label>

              <div className="relative">
                <Phone className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-brand" />

                <input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  placeholder="Enter your phone number"
                  required
                  disabled={loading}
                  className="input-brand h-12 w-full rounded-xl pl-12 pr-4 text-sm outline-none disabled:opacity-60"
                />
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-col justify-between gap-4 border-t border-[var(--border)] pt-6 sm:flex-row sm:items-center">
            <p className="flex items-center gap-2 text-xs text-secondary">
              <ShieldCheck className="h-4 w-4 text-brand" />
              Your personal information is protected.
            </p>

            <button
              type="submit"
              disabled={loading}
              className="flex h-12 items-center justify-center gap-2 rounded-xl bg-brand px-6 text-sm font-semibold text-white shadow-brand-button transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
