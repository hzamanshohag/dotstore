import { connectDB } from "@/lib/mongodb";
import Category from "@/models/Category";
import {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "@/validations/category.validation";
import mongoose from "mongoose";

type CategoryLanguage = "en" | "bn";
// Check parent category
const validateParentCategory = async (
  parentCategory: string | null,
  currentCategoryId?: string,
) => {
  if (!parentCategory) return;

  const parent = await Category.findById(parentCategory);

  if (!parent) {
    throw new Error("Parent category not found");
  }

  // Prevent category from becoming its own parent
  if (currentCategoryId && parentCategory === currentCategoryId) {
    throw new Error("Category cannot be its own parent");
  }

  // Prevent circular category hierarchy
  if (currentCategoryId) {
    let currentParentId: string | null = parentCategory;

    while (currentParentId) {
      if (currentParentId === currentCategoryId) {
        throw new Error("Cannot move category under its own descendant");
      }

      const currentParent = (await Category.findById(currentParentId)
        .select("parentCategory")
        .lean()) as {
        parentCategory?: mongoose.Types.ObjectId | null;
      } | null;

      currentParentId = currentParent?.parentCategory
        ? currentParent.parentCategory.toString()
        : null;
    }
  }
};

// Create Category
export const createCategory = async (data: CreateCategoryInput) => {
  await connectDB();

  await validateParentCategory(data.parentCategory ?? null);

  const category = await Category.create({
    ...data,
    parentCategory: data.parentCategory ?? null,
  });

  return category;
};

// Get All Categories
export const getCategories = async () => {
  await connectDB();

  const categories = await Category.find()
    .populate("parentCategory", "name slug")
    .sort({ createdAt: -1 })
    .lean();

  return categories;
};

// Get Main Categories
export const getMainCategories = async () => {
  await connectDB();

  return Category.find({
    parentCategory: null,
    status: "active",
  })
    .sort({ createdAt: -1 })
    .lean();
};

// Get Subcategories by Parent ID
export const getSubCategories = async (parentCategoryId: string) => {
  await connectDB();

  if (!mongoose.Types.ObjectId.isValid(parentCategoryId)) {
    throw new Error("Invalid parent category ID");
  }

  return Category.find({
    parentCategory: parentCategoryId,
  })
    .sort({ createdAt: -1 })
    .lean();
};

// Get Category by ID
export const getCategoryById = async (id: string) => {
  await connectDB();

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new Error("Invalid category ID");
  }

  const category = await Category.findById(id)
    .populate("parentCategory", "name slug")
    .lean();

  if (!category) {
    throw new Error("Category not found");
  }

  return category;
};

// Update Category
export const updateCategory = async (id: string, data: UpdateCategoryInput) => {
  await connectDB();

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new Error("Invalid category ID");
  }

  const existingCategory = await Category.findById(id);

  if (!existingCategory) {
    throw new Error("Category not found");
  }

  if (data.parentCategory !== undefined) {
    await validateParentCategory(data.parentCategory, id);
  }

  const updatedCategory = await Category.findByIdAndUpdate(
    id,
    { $set: data },
    {
      new: true,
      runValidators: true,
    },
  ).populate("parentCategory", "name slug");

  return updatedCategory;
};

// Delete Category
export const deleteCategory = async (id: string) => {
  await connectDB();

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new Error("Invalid category ID");
  }

  const category = await Category.findById(id);

  if (!category) {
    throw new Error("Category not found");
  }

  // Prevent deletion if child categories exist
  const hasChildren = await Category.exists({
    parentCategory: id,
  });

  if (hasChildren) {
    throw new Error(
      "Cannot delete category. Please delete or move its subcategories first.",
    );
  }

  await Category.findByIdAndDelete(id);

  return {
    message: "Category deleted successfully",
  };
};


export const getCategoryBySlug = async (
  slug: string,
  lang: CategoryLanguage
) => {
  await connectDB();

  if (!slug?.trim()) {
    throw new Error("Category slug is required");
  }

  if (!["en", "bn"].includes(lang)) {
    throw new Error("Invalid language");
  }

  const category = await Category.findOne({
    [`slug.${lang}`]: slug.trim().toLowerCase(),
    status: "active",
  })
    .populate("parentCategory", "name slug")
    .lean();

  if (!category) {
    throw new Error("Category not found");
  }

  return category;
};
