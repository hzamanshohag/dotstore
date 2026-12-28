import { z } from "zod";

export const createUserSchema = z.object({
  name: z.string().min(2).max(20),
  email: z.string().email().optional().or(z.literal("")),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(12, "Password cannot exceed 12 characters")
    .optional(),
  phone: z.string().min(11),
  deliveryAddress: z.string().trim().optional(),
});

export const updateUserSchema = z.object({
  name: z.string().min(2).max(20).optional(),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().min(11).optional(),
  avatar: z.string().optional(),
  role: z.enum(["admin", "user", "wholesale"]).optional(),
  deliveryAddress: z.string().trim().optional(),
  status: z.enum(["pending", "active", "inactive", "suspended"]).optional(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .max(12, "Password must not exceed 12 characters"),

    newPassword: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .max(12, "Password must not exceed 12 characters"),

    confirmPassword: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .max(12, "Password must not exceed 12 characters"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different",
    path: ["newPassword"],
  });

export const loginSchema = z.object({
  identifier: z.string().min(1, "Phone or email is required"),
  password: z.string().min(1, "Password is required"),
});
