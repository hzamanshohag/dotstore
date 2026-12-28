"use client";

import { Eye, EyeOff, KeyRound, Loader2, LockKeyhole } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type PasswordField = "currentPassword" | "newPassword" | "confirmPassword";

export default function UserChangePasswordPage() {
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const togglePassword = (field: PasswordField) => {
    setShowPassword((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.currentPassword.trim()) {
      toast.error("Please enter your current password.");
      return;
    }

    if (formData.newPassword.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      toast.error("New password and confirm password do not match.");
      return;
    }

    if (formData.currentPassword === formData.newPassword) {
      toast.error("New password must be different from current password.");
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await fetch("/api/users/change-password", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
          confirmPassword: formData.confirmPassword,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        if (result.field === "currentPassword") {
          toast.error("Your current password is incorrect.");
          return;
        }

        if (result.errors?.fieldErrors) {
          const errors = result.errors.fieldErrors;

          toast.error(
            errors.currentPassword?.[0] ||
              errors.newPassword?.[0] ||
              errors.confirmPassword?.[0] ||
              result.message,
          );

          return;
        }

        toast.error(result.message || "Failed to change password.");
        return;
      }

      toast.success(result.message || "Password changed successfully.");

      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderPasswordField = ({
    name,
    label,
    placeholder,
  }: {
    name: PasswordField;
    label: string;
    placeholder: string;
  }) => {
    const isVisible = showPassword[name];

    return (
      <div>
        <label
          htmlFor={name}
          className="mb-2 block text-sm font-semibold text-main"
        >
          {label}
        </label>

        <div className="relative">
          <input
            id={name}
            name={name}
            type={isVisible ? "text" : "password"}
            value={formData[name]}
            onChange={handleChange}
            placeholder={placeholder}
            required
            autoComplete={
              name === "currentPassword" ? "current-password" : "new-password"
            }
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 pr-12 text-sm text-main outline-none transition placeholder:text-secondary focus:border-brand focus:ring-2 focus:ring-brand/10"
          />

          <button
            type="button"
            onClick={() => togglePassword(name)}
            aria-label={isVisible ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-secondary transition hover:bg-[var(--surface-secondary)] hover:text-main"
          >
            {isVisible ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}
      <div>
        <div className="flex items-center gap-2">
          <LockKeyhole size={24} className="text-brand" />

          <h1 className="text-2xl font-bold text-main">Change Password</h1>
        </div>

        <p className="mt-2 text-sm text-secondary">
          Update your account password to keep your account secure.
        </p>
      </div>

      {/* CHANGE PASSWORD FORM */}
      <div className="max-w-2xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--primary-light)] text-brand">
            <KeyRound size={21} />
          </div>

          <div>
            <h2 className="font-bold text-main">Password Information</h2>

            <p className="text-xs text-secondary">
              Enter your current and new password below.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* CURRENT PASSWORD */}
          {renderPasswordField({
            name: "currentPassword",
            label: "Current Password",
            placeholder: "Enter your current password",
          })}

          <div className="border-t border-[var(--border)]" />

          {/* NEW PASSWORD */}
          {renderPasswordField({
            name: "newPassword",
            label: "New Password",
            placeholder: "Enter your new password",
          })}

          {/* CONFIRM PASSWORD */}
          {renderPasswordField({
            name: "confirmPassword",
            label: "Confirm New Password",
            placeholder: "Re-enter your new password",
          })}

          {/* PASSWORD REQUIREMENT */}
          <div className="rounded-xl bg-[var(--background)] p-4">
            <p className="mb-2 text-xs font-semibold text-main">
              Password requirements
            </p>

            <ul className="space-y-1.5 text-xs text-secondary">
              <li>• Minimum 6 characters</li>
              <li>• Must match the confirmation password</li>
              <li>• Must be different from your current password</li>
            </ul>
          </div>

          {/* SUBMIT BUTTON */}
          <div className="flex flex-col-reverse gap-3 border-t border-[var(--border)] pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() =>
                setFormData({
                  currentPassword: "",
                  newPassword: "",
                  confirmPassword: "",
                })
              }
              className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-main transition hover:bg-[var(--surface-secondary)] disabled:opacity-50"
            >
              Clear Fields
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <LockKeyhole size={18} />
              )}

              {isSubmitting ? "Updating..." : "Update Password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
