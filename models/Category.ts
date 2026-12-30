
import mongoose, { Schema, model, models } from "mongoose";

const categorySchema = new Schema(
  {
    name: {
      en: { type: String, required: true, trim: true },
      bn: { type: String, required: true, trim: true },
    },

    slug: {
      en: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
      },
      bn: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
      },
    },

    parentCategory: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },

    image: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  { timestamps: true }
);

// Unique slug for each language
categorySchema.index({ "slug.en": 1 }, { unique: true });
categorySchema.index({ "slug.bn": 1 }, { unique: true });

const Category =
  models.Category || model("Category", categorySchema);

export default Category;
