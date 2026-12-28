"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { toast } from "sonner";

interface LoginFormData {
  identifier: string;
  password: string;
}

export default function LoginPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState<LoginFormData>({
    identifier: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.identifier.trim()) {
      toast.error("Please enter your email or phone number.");
      return;
    }

    if (!formData.password) {
      toast.error("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          identifier: formData.identifier.trim(),
          password: formData.password,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Invalid login credentials");
      }

      toast.success(data.message || "Login successful!");

      const role = data.data?.role;

      switch (role) {
        case "admin":
          router.replace("/admin/dashboard");
          break;

        case "user":
          router.replace("/user/dashboard");
          break;

        case "wholesale":
          router.replace("/wholesale-user/dashboard");
          break;

        default:
          toast.error("Invalid user role.");
          return;
      }
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4 },
    },
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--background)] px-4 py-10 sm:px-6">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-brand-light opacity-60 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-brand-light opacity-60 blur-3xl" />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 w-full max-w-[460px]"
      >
        <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-brand">
          {/* Header */}
          <div className="px-6 pb-6 pt-10 text-center sm:px-10 sm:pt-12">
            <motion.div
              variants={itemVariants}
              className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand text-white shadow-brand-button"
            >
              <LogIn size={30} strokeWidth={1.8} />
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="text-2xl font-bold tracking-tight text-main sm:text-3xl"
            >
              Welcome Back
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="mt-2 text-sm text-secondary"
            >
              Access your account securely
            </motion.p>
          </div>

          {/* Login Form */}
          <motion.form
            variants={containerVariants}
            onSubmit={handleSubmit}
            className="space-y-5 px-6 pb-9 sm:px-10 sm:pb-11"
          >
            <motion.div variants={itemVariants}>
              {/* <h2 className="mb-5 text-sm font-semibold text-main">
                Sign in to continue
              </h2> */}

              <div className="space-y-4">
                {/* Email or Phone */}
                <div>
                  <label
                    htmlFor="identifier"
                    className="mb-2 block text-sm font-medium text-[var(--foreground)]"
                  >
                    Email or Phone
                  </label>

                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-brand" />

                    <input
                      id="identifier"
                      type="text"
                      name="identifier"
                      placeholder="Enter your email or phone"
                      value={formData.identifier}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          identifier: e.target.value,
                        }))
                      }
                      autoComplete="username"
                      required
                      disabled={loading}
                      className="input-brand h-13 w-full rounded-xl pl-12 pr-4 text-sm outline-none disabled:opacity-60"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-medium text-[var(--foreground)]"
                  >
                    Password
                  </label>

                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-brand" />

                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          password: e.target.value,
                        }))
                      }
                      autoComplete="current-password"
                      required
                      disabled={loading}
                      className="input-brand h-13 w-full rounded-xl pl-12 pr-12 text-sm outline-none disabled:opacity-60"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] transition hover:text-brand"
                    >
                      {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Forgot Password */}
            <motion.div variants={itemVariants} className="flex justify-end">
              <Link
                href="/forgot-password"
                className="text-sm font-medium text-brand transition hover:text-brand-dark hover:underline"
              >
                Forgot Password?
              </Link>
            </motion.div>

            {/* Submit Button */}
            <motion.div variants={itemVariants}>
              <button
                type="submit"
                disabled={loading}
                className="group flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-white shadow-brand-button transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-hover hover:shadow-brand-button disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
              >
                {loading ? (
                  <>
                    <Loader2 size={19} className="animate-spin" />
                    Logging in...
                  </>
                ) : (
                  <>
                    Login to Account
                    <ArrowRight
                      size={18}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
            </motion.div>

            {/* Register Link */}
            <motion.div
              variants={itemVariants}
              className="border-t border-[var(--border)] pt-6 text-center"
            >
              <p className="text-sm text-secondary">
                Don&apos;t have an account?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-brand transition hover:text-brand-dark hover:underline"
                >
                  Create Account
                </Link>
              </p>
            </motion.div>
          </motion.form>
        </div>

        {/* Security Footer */}
        <motion.div
          variants={itemVariants}
          className="mt-6 flex items-center justify-center gap-2 text-xs text-[var(--text-muted)]"
        >
          <ShieldCheck size={15} />
          <span>Your account is protected and secure</span>
        </motion.div>
      </motion.div>
    </main>
  );
}
