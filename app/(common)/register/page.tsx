
"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  UserRound,
  Mail,
  Phone,
  Lock,
  MapPin,
  Eye,
  EyeOff,
  UserRoundPlus,
  ArrowRight,
  Loader2,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";

interface RegisterFormData {
  name: string;
  email: string;
  phone: string;
  password: string;
  deliveryAddress: string;
}

export default function RegisterPage() {
  const router = useRouter();

  const [formData, setFormData] = useState<RegisterFormData>({
    name: "",
    email: "",
    phone: "",
    password: "",
    deliveryAddress: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      toast.error("Please enter your full name.");
      return false;
    }

    if (!formData.email.trim()) {
      toast.error("Please enter your email address.");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(formData.email)) {
      toast.error("Please enter a valid email address.");
      return false;
    }

    if (!formData.phone.trim()) {
      toast.error("Please enter your phone number.");
      return false;
    }

    if (!formData.password) {
      toast.error("Please enter your password.");
      return false;
    }

    if (formData.password.length < 6 || formData.password.length > 12) {
      toast.error("Password must be between 6 and 12 characters.");
      return false;
    }

    if (!formData.deliveryAddress.trim()) {
      toast.error("Please enter your delivery address.");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);

      const response = await fetch("/api/users/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          password: formData.password,
          deliveryAddress: formData.deliveryAddress.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const validationMessage = data.errors
          ?.map((err: { message: string }) => err.message)
          .join(", ");

        throw new Error(
          validationMessage || data.message || "Registration failed."
        );
      }

      toast.success(data.message || "Account created successfully!");

      router.push("/login");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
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
        className="relative z-10 w-full max-w-[520px]"
      >
        <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-brand">
          {/* Header */}
          <div className="px-6 pb-5 pt-9 text-center sm:px-10 sm:pt-11">
            <motion.div
              variants={itemVariants}
              className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand text-white shadow-brand-button"
            >
              <UserRoundPlus size={30} strokeWidth={1.8} />
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="text-2xl font-bold tracking-tight text-main sm:text-3xl"
            >
              Create New Account
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="mt-2 text-sm text-secondary"
            >
              Register to get started
            </motion.p>
          </div>

          {/* Registration Form */}
          <motion.form
            variants={containerVariants}
            onSubmit={handleSubmit}
            className="space-y-5 px-6 pb-9 sm:px-10 sm:pb-11"
          >
            <motion.div variants={itemVariants}>
              {/* <h2 className="mb-5 text-sm font-semibold text-main">
                Register a new account
              </h2> */}

              <div className="space-y-4">
                {/* Full Name */}
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-sm font-medium text-[var(--foreground)]"
                  >
                    Full Name
                  </label>

                  <div className="relative">
                    <UserRound className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-brand" />

                    <input
                      id="name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={handleChange}
                      disabled={loading}
                      className="input-brand h-13 w-full rounded-xl pl-12 pr-4 text-sm outline-none disabled:opacity-60"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-medium text-[var(--foreground)]"
                  >
                    Email Address
                  </label>

                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-brand" />

                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="Enter your email address"
                      value={formData.email}
                      onChange={handleChange}
                      disabled={loading}
                      className="input-brand h-13 w-full rounded-xl pl-12 pr-4 text-sm outline-none disabled:opacity-60"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label
                    htmlFor="phone"
                    className="mb-2 block text-sm font-medium text-[var(--foreground)]"
                  >
                    Phone Number
                  </label>

                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-brand" />

                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="Enter your phone number"
                      value={formData.phone}
                      onChange={handleChange}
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
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Create a password"
                      value={formData.password}
                      onChange={handleChange}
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
                      {showPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  </div>

                  <p className="mt-2 text-xs text-[var(--text-muted)]">
                    Password must be 6–12 characters.
                  </p>
                </div>

                {/* Delivery Address */}
                <div>
                  <label
                    htmlFor="deliveryAddress"
                    className="mb-2 block text-sm font-medium text-[var(--foreground)]"
                  >
                    Address
                  </label>

                  <div className="relative">
                    <MapPin className="absolute left-4 top-4 h-5 w-5 text-brand" />

                    <textarea
                      id="deliveryAddress"
                      name="deliveryAddress"
                      rows={3}
                      autoComplete="street-address"
                      placeholder="Enter your full delivery address"
                      value={formData.deliveryAddress}
                      onChange={handleChange}
                      disabled={loading}
                      className="input-brand w-full resize-none rounded-xl py-3 pl-12 pr-4 text-sm outline-none disabled:opacity-60"
                    />
                  </div>
                </div>
              </div>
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
                    Creating Account...
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight
                      size={18}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
            </motion.div>

            {/* Login Link */}
            <motion.div
              variants={itemVariants}
              className="border-t border-[var(--border)] pt-6 text-center"
            >
              <p className="text-sm text-secondary">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => router.push("/login")}
                  className="font-semibold text-brand transition hover:text-brand-dark hover:underline"
                >
                  Sign in
                </button>
              </p>
            </motion.div>
          </motion.form>
        </div>

        {/* Footer */}
        {/* <motion.div
          variants={itemVariants}
          className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-400"
        >
          <ShoppingBag size={14} />
          <span>Welcome to DotStore</span>
        </motion.div> */}
      </motion.div>
    </main>
  );
}
