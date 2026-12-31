
import { z } from "zod";

// ============================================
// LOCALIZED TEXT
// ============================================

const localizedTextSchema = z.object({
  en: z.string().trim(),
  bn: z.string().trim(),
});

// ============================================
// CREATE PAYMENT METHOD
// ============================================

export const createPaymentMethodSchema = z.object({
  name: z.object({
    en: z.string().trim().min(1, "English name is required"),
    bn: z.string().trim().min(1, "Bangla name is required"),
  }),

  // Rich text editor HTML
  instruction: localizedTextSchema.default({
    en: "",
    bn: "",
  }),

  phone: z.string().trim().default(""),

  sortOrder: z.coerce
    .number()
    .int()
    .min(0, "Sort order cannot be negative")
    .default(0),

  discountPercentage: z.coerce
    .number()
    .min(0, "Discount cannot be negative")
    .max(100, "Discount cannot exceed 100%")
    .default(0),

  status: z.enum(["active", "inactive"]).default("active"),
});

// ============================================
// UPDATE PAYMENT METHOD
// ============================================

export const updatePaymentMethodSchema = z
  .object({
    name: z
      .object({
        en: z.string().trim().min(1, "English name is required"),
        bn: z.string().trim().min(1, "Bangla name is required"),
      })
      .optional(),

    instruction: localizedTextSchema.optional(),

    phone: z.string().trim().optional(),

    sortOrder: z.coerce
      .number()
      .int()
      .min(0, "Sort order cannot be negative")
      .optional(),

    discountPercentage: z.coerce
      .number()
      .min(0, "Discount cannot be negative")
      .max(100, "Discount cannot exceed 100%")
      .optional(),

    status: z.enum(["active", "inactive"]).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

// ============================================
// TYPES
// ============================================

export type CreatePaymentMethodInput = z.infer<
  typeof createPaymentMethodSchema
>;

export type UpdatePaymentMethodInput = z.infer<
  typeof updatePaymentMethodSchema
>;
