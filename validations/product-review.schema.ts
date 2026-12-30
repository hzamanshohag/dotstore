
import { z } from "zod";

export const createProductReviewSchema = z.object({
  productIdentifier: z
    .string()
    .trim()
    .min(1, "Product slug, ID or SKU is required."),

  name: z
    .string()
    .trim()
    .min(2, "Reviewer name must be at least 2 characters.")
    .max(100, "Reviewer name cannot exceed 100 characters."),

  text: z
    .string()
    .trim()
    .min(5, "Review must be at least 5 characters.")
    .max(2000, "Review cannot exceed 2000 characters."),

  rating: z
    .number()
    .int("Rating must be a whole number.")
    .min(1, "Minimum rating is 1.")
    .max(5, "Maximum rating is 5."),
});

export const updateProductReviewSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .optional(),

  text: z
    .string()
    .trim()
    .min(5)
    .max(2000)
    .optional(),

  rating: z
    .number()
    .int()
    .min(1)
    .max(5)
    .optional(),
}).refine(
  (data) =>
    data.name !== undefined ||
    data.text !== undefined ||
    data.rating !== undefined,
  {
    message: "At least one field is required.",
  }
);
