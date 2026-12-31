
import { z } from "zod";

// ============================================
// LOCALIZED TEXT
// ============================================

const localizedTextSchema = z.object({
  en: z.string().trim(),
  bn: z.string().trim(),
});

// ============================================
// FREE DELIVERY
// ============================================

const freeDeliverySchema = z.object({
  enabled: z.boolean().default(false),

  minimumOrderAmount: z.coerce
    .number()
    .min(0, "Minimum order amount cannot be negative")
    .default(0),
});

// ============================================
// CREATE DELIVERY
// ============================================

export const createDeliverySchema = z
  .object({
    name: z.object({
      en: z.string().trim().min(1, "English name is required"),
      bn: z.string().trim().min(1, "Bangla name is required"),
    }),

    shippingCharge: z.coerce
      .number()
      .min(0, "Shipping charge cannot be negative"),

    freeDelivery: freeDeliverySchema.default({
      enabled: false,
      minimumOrderAmount: 0,
    }),

    isOffer: z.boolean().default(false),

    // Empty labels are allowed for regular delivery.
    offerLabel: localizedTextSchema.default({
      en: "",
      bn: "",
    }),

    sortOrder: z.coerce
      .number()
      .int()
      .min(0, "Sort order cannot be negative")
      .default(0),

    status: z.enum(["active", "inactive"]).default("active"),
  })
  .superRefine((data, ctx) => {
    if (data.isOffer) {
      if (!data.offerLabel.en) {
        ctx.addIssue({
          code: "custom",
          path: ["offerLabel", "en"],
          message: "English offer label is required",
        });
      }

      if (!data.offerLabel.bn) {
        ctx.addIssue({
          code: "custom",
          path: ["offerLabel", "bn"],
          message: "Bangla offer label is required",
        });
      }
    }
  });

// ============================================
// UPDATE DELIVERY
// ============================================

export const updateDeliverySchema = z
  .object({
    name: z
      .object({
        en: z.string().trim().min(1, "English name is required"),
        bn: z.string().trim().min(1, "Bangla name is required"),
      })
      .optional(),

    shippingCharge: z.coerce
      .number()
      .min(0, "Shipping charge cannot be negative")
      .optional(),

    freeDelivery: freeDeliverySchema.optional(),

    isOffer: z.boolean().optional(),

    offerLabel: localizedTextSchema.optional(),

    sortOrder: z.coerce
      .number()
      .int()
      .min(0, "Sort order cannot be negative")
      .optional(),

    status: z.enum(["active", "inactive"]).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required for update",
  })
  .superRefine((data, ctx) => {
    if (data.isOffer === true) {
      if (!data.offerLabel?.en) {
        ctx.addIssue({
          code: "custom",
          path: ["offerLabel", "en"],
          message: "English offer label is required",
        });
      }

      if (!data.offerLabel?.bn) {
        ctx.addIssue({
          code: "custom",
          path: ["offerLabel", "bn"],
          message: "Bangla offer label is required",
        });
      }
    }
  });

// ============================================
// TYPES
// ============================================

export type CreateDeliveryInput = z.infer<
  typeof createDeliverySchema
>;

export type UpdateDeliveryInput = z.infer<
  typeof updateDeliverySchema
>;
