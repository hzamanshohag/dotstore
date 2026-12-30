
import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid category ID");

const multilingualSchema = z.object({
  en: z.string().trim().min(1, "English value is required"),
  bn: z.string().trim().min(1, "Bangla value is required"),
});

const slugSchema = z.object({
  en: z
    .string()
    .trim()
    .min(1, "English slug is required")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid English slug"),

  bn: z
    .string()
    .trim()
    .min(1, "Bangla slug is required"),
});

// Create Category
export const createCategorySchema = z.object({
  name: multilingualSchema,

  slug: slugSchema,

  parentCategory: objectIdSchema.nullable().optional().default(null),

  image: z.string().trim().optional().default(""),

  status: z.enum(["active", "inactive"]).optional().default("active"),
});

// Update Category
export const updateCategorySchema = z.object({
  name: multilingualSchema.optional(),

  slug: slugSchema.optional(),

  parentCategory: objectIdSchema.nullable().optional(),

  image: z.string().trim().optional(),

  status: z.enum(["active", "inactive"]).optional(),
});

export type CreateCategoryInput = z.infer<
  typeof createCategorySchema
>;

export type UpdateCategoryInput = z.infer<
  typeof updateCategorySchema
>;
