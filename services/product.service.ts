
import "server-only";

import { Types } from "mongoose";
import { cacheTag, revalidateTag } from "next/cache";

import Product from "@/models/product.model";
import Category from "@/models/Category";
import cloudinary from "@/lib/cloudinary";
import { uploadImage } from "@/utils/upload-image";

import type { IProductImage } from "@/models/product.model";

// ─── Types ─────────────────────────────────────────────

export interface ProductColorInput {
  name: {
    en: string;
    bn: string;
  };
  quantity: number;
  images?: IProductImage[];
}

export interface CreateProductInput {
  name: {
    en: string;
    bn: string;
  };

  slug: string;
  sku: string;

  price: number;
  discountPrice?: number;
  wholesalePrice?: number;
  currency?: string;

  images?: IProductImage[];

  colorFamily?: ProductColorInput[];

  totalQuantity?: number;

  productDetails?: {
    en?: string;
    bn?: string;
  };

  totalRatings?: number;
  averageRating?: number;

  specificationsOf?: Record<string, string>;

  flashSale?: boolean;

  category: string;

  status?: "active" | "inactive";
}

export type UpdateProductInput = Partial<CreateProductInput>;

interface GetProductsOptions {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  status?: "active" | "inactive";
  flashSale?: boolean;
}

// ─── Cache Tags ────────────────────────────────────────

const PRODUCTS_CACHE_TAG = "products";

function productIdTag(id: string) {
  return `product-id-${id}`;
}

function productSlugTag(slug: string) {
  return `product-slug-${slug}`;
}

function invalidateProductCache(
  id?: string,
  slugs: string[] = []
) {
  revalidateTag(PRODUCTS_CACHE_TAG, { expire: 0 });

  if (id) {
    revalidateTag(productIdTag(id), { expire: 0 });
  }

  for (const slug of new Set(slugs.filter(Boolean))) {
    revalidateTag(productSlugTag(slug), { expire: 0 });
  }
}

// Convert Mongoose objects into cache-safe plain objects.
function toCacheSafe<T>(value: T): T {
  if (value === null || value === undefined) {
    return value;
  }

  return JSON.parse(JSON.stringify(value)) as T;
}

// ─── Helpers ───────────────────────────────────────────

function isValidObjectId(id: string) {
  return Types.ObjectId.isValid(id);
}

function calculateStock(
  colorFamily?: ProductColorInput[],
  totalQuantity = 0
) {
  if (colorFamily && colorFamily.length > 0) {
    return colorFamily.reduce(
      (total: number, color: ProductColorInput) =>
        total + Number(color.quantity || 0),
      0
    );
  }

  return Number(totalQuantity || 0);
}

// ─── Build Category Path ───────────────────────────────

export async function buildCategoryPath(categoryId: string) {
  if (!isValidObjectId(categoryId)) {
    throw new Error("Invalid category ID.");
  }

  const categoryPath: {
    categoryId: Types.ObjectId;
    name: {
      en: string;
      bn: string;
    };
    slug: {
      en: string;
      bn: string;
    };
  }[] = [];

  const visited = new Set<string>();

  let currentCategory = await Category.findById(categoryId).lean();

  if (!currentCategory) {
    throw new Error("Category not found.");
  }

  while (currentCategory) {
    const currentId = currentCategory._id.toString();

    if (visited.has(currentId)) {
      throw new Error("Circular category hierarchy detected.");
    }

    visited.add(currentId);

    if (currentCategory.status !== "active") {
      throw new Error("Cannot use an inactive category.");
    }

    categoryPath.unshift({
      categoryId: currentCategory._id,
      name: currentCategory.name,
      slug: currentCategory.slug,
    });

    if (!currentCategory.parentCategory) {
      break;
    }

    currentCategory = await Category.findById(
      currentCategory.parentCategory
    ).lean();

    if (!currentCategory) {
      throw new Error("Parent category not found.");
    }
  }

  return categoryPath;
}

// ─── Create Product ────────────────────────────────────

export async function createProduct(data: CreateProductInput) {
  if (!data.category) {
    throw new Error("Product category is required.");
  }

  const categoryPath = await buildCategoryPath(data.category);

  const product = await Product.create({
    name: data.name,

    slug: data.slug.trim().toLowerCase(),
    sku: data.sku.trim().toUpperCase(),

    price: data.price,
    discountPrice: data.discountPrice ?? 0,
    wholesalePrice: data.wholesalePrice ?? 0,
    currency: data.currency || "BDT",

    images: data.images || [],
    colorFamily: data.colorFamily || [],

    totalQuantity: calculateStock(
      data.colorFamily,
      data.totalQuantity
    ),

    productDetails: {
      en: data.productDetails?.en || "",
      bn: data.productDetails?.bn || "",
    },

    totalRatings: data.totalRatings ?? 0,
    averageRating: data.averageRating ?? 0,

    specificationsOf: data.specificationsOf || {},

    flashSale: data.flashSale ?? false,

    category: new Types.ObjectId(data.category),
    categoryPath,

    status: data.status || "active",
  });

  invalidateProductCache(
    product._id.toString(),
    [product.slug]
  );

  return product;
}

// ─── Get Products ──────────────────────────────────────

export async function getProducts(options?: GetProductsOptions) {
  "use cache";

  cacheTag(PRODUCTS_CACHE_TAG);

  const page = Math.max(1, Number(options?.page) || 1);

  const limit = Math.min(
    100,
    Math.max(1, Number(options?.limit) || 12)
  );

  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};

  if (options?.status) {
    filter.status = options.status;
  }

  if (options?.category) {
    if (!isValidObjectId(options.category)) {
      throw new Error("Invalid category ID.");
    }

    filter.category = new Types.ObjectId(options.category);
  }

  if (typeof options?.flashSale === "boolean") {
    filter.flashSale = options.flashSale;
  }

  if (options?.search?.trim()) {
    const search = options.search.trim();

    filter.$or = [
      { "name.en": { $regex: search, $options: "i" } },
      { "name.bn": { $regex: search, $options: "i" } },
      { sku: { $regex: search, $options: "i" } },
    ];
  }

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Product.countDocuments(filter),
  ]);

  return toCacheSafe({
    products,

    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    },
  });
}

// ─── Get Product By ID ─────────────────────────────────

export async function getProductById(id: string) {
  "use cache";

  if (!isValidObjectId(id)) {
    throw new Error("Invalid product ID.");
  }

  cacheTag(PRODUCTS_CACHE_TAG, productIdTag(id));

  const product = await Product.findById(id)
    .populate("category", "name slug parentCategory")
    .populate("categoryPath.categoryId", "name slug")
    .lean();

  if (!product) {
    return null;
  }

  cacheTag(productSlugTag(product.slug));

  return toCacheSafe(product);
}

// ─── Get Product By Slug ───────────────────────────────

export async function getProductBySlug(slug: string) {
  "use cache";

  const normalizedSlug = slug.trim().toLowerCase();

  cacheTag(
    PRODUCTS_CACHE_TAG,
    productSlugTag(normalizedSlug)
  );

  const product = await Product.findOne({
    slug: normalizedSlug,
    status: "active",
  })
    .populate("category", "name slug")
    .lean();

  if (!product) {
    return null;
  }

  cacheTag(productIdTag(product._id.toString()));

  return toCacheSafe(product);
}

// ─── Get Product By Slug Or ID ─────────────────────────




export async function getProductBySlugOrId(
  identifier: string
) {
  const value = identifier.trim();

  if (!value) {
    return null;
  }

  const isObjectId = /^[a-fA-F0-9]{24}$/.test(value);

  const filter = isObjectId
    ? {
        _id: new Types.ObjectId(value),
        status: "active",
      }
    : {
        slug: value.toLowerCase(),
        status: "active",
      };

  const startTime = Date.now();

  try {
    console.log("[PRODUCT SERVICE] Searching:", value);

    const product = await Product.findOne(filter)
      .lean()
      .exec();

    console.log(
      "[PRODUCT SERVICE] Query completed:",
      Date.now() - startTime,
      "ms"
    );

    if (!product) {
      console.log("[PRODUCT SERVICE] Product not found");
      return null;
    }

    // Convert MongoDB values into plain serializable data.
    const serializedProduct = JSON.parse(
      JSON.stringify(product)
    );

    return serializedProduct;
  } catch (error) {
    console.error(
      "[PRODUCT SERVICE] Query error:",
      error
    );

    throw error;
  }
}




// ─── Update Product ────────────────────────────────────

export async function updateProduct(
  id: string,
  data: UpdateProductInput
) {
  if (!isValidObjectId(id)) {
    throw new Error("Invalid product ID.");
  }

  const product = await Product.findById(id);

  if (!product) {
    throw new Error("Product not found.");
  }

  const oldSlug = product.slug;

  const updateData: Record<string, unknown> = {};

  const allowedFields = [
    "name",
    "price",
    "discountPrice",
    "wholesalePrice",
    "currency",
    "productDetails",
    "totalRatings",
    "averageRating",
    "specificationsOf",
    "flashSale",
    "status",
    "images",
  ] as const;

  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      updateData[field] = data[field];
    }
  }

  if (data.slug !== undefined) {
    updateData.slug = data.slug.trim().toLowerCase();
  }

  if (data.sku !== undefined) {
    updateData.sku = data.sku.trim().toUpperCase();
  }

  if (data.category !== undefined) {
    const categoryPath = await buildCategoryPath(data.category);

    updateData.category = new Types.ObjectId(data.category);
    updateData.categoryPath = categoryPath;
  }

  if (data.colorFamily !== undefined) {
    updateData.colorFamily = data.colorFamily;

    updateData.totalQuantity = calculateStock(
      data.colorFamily,
      data.totalQuantity
    );
  } else if (data.totalQuantity !== undefined) {
    updateData.totalQuantity = data.totalQuantity;
  }

  product.set(updateData);

  await product.save();

  invalidateProductCache(
    product._id.toString(),
    [oldSlug, product.slug]
  );

  return product;
}

// ─── Delete Product ────────────────────────────────────

export async function deleteProduct(id: string) {
  if (!isValidObjectId(id)) {
    throw new Error("Invalid product ID.");
  }

  const product = await Product.findById(id);

  if (!product) {
    throw new Error("Product not found.");
  }

  const images: IProductImage[] = [
    ...(product.images || []),

    ...(product.colorFamily || []).flatMap(
      (color: ProductColorInput) => color.images || []
    ),
  ];

  const publicIds = [
    ...new Set(
      images
        .map((image: IProductImage) => image.publicId)
        .filter(Boolean)
    ),
  ];

  const results = await Promise.allSettled(
    publicIds.map((publicId) =>
      cloudinary.uploader.destroy(publicId, {
        resource_type: "image",
      })
    )
  );

  const hasFailure = results.some(
    (result) =>
      result.status === "rejected" ||
      (result.status === "fulfilled" &&
        !["ok", "not found"].includes(result.value.result))
  );

  if (hasFailure) {
    throw new Error(
      "Some images could not be deleted from Cloudinary. Product was not deleted."
    );
  }

  const deletedSlug = product.slug;

  await product.deleteOne();

  invalidateProductCache(id, [deletedSlug]);

  return {
    message: "Product deleted successfully.",
    deletedImages: publicIds.length,
  };
}

// ─── Add Product Images ────────────────────────────────

export async function addProductImages(
  productId: string,
  files: File[]
) {
  if (!isValidObjectId(productId)) {
    throw new Error("Invalid product ID.");
  }

  if (!files.length) {
    throw new Error("Please select at least one image.");
  }

  if (files.length > 10) {
    throw new Error("Maximum 10 images allowed per upload.");
  }

  const product = await Product.findById(productId);

  if (!product) {
    throw new Error("Product not found.");
  }

  const uploadedImages: IProductImage[] = [];

  try {
    for (const file of files) {
      const image = await uploadImage(
        file,
        "dotstore/products"
      );

      uploadedImages.push(image);
    }

    product.images.push(...uploadedImages);

    await product.save();

    invalidateProductCache(
      product._id.toString(),
      [product.slug]
    );

    return product.images;
  } catch (error) {
    await Promise.allSettled(
      uploadedImages.map((image: IProductImage) =>
        cloudinary.uploader.destroy(image.publicId, {
          resource_type: "image",
        })
      )
    );

    throw error;
  }
}

// ─── Delete Product Image ──────────────────────────────

export async function deleteProductImage(
  productId: string,
  publicId: string
) {
  if (!isValidObjectId(productId)) {
    throw new Error("Invalid product ID.");
  }

  if (!publicId?.trim()) {
    throw new Error("Image publicId is required.");
  }

  const product = await Product.findById(productId);

  if (!product) {
    throw new Error("Product not found.");
  }

  const imageExists = product.images.some(
    (image: IProductImage) => image.publicId === publicId
  );

  if (!imageExists) {
    throw new Error("Product image not found.");
  }

  const result = await cloudinary.uploader.destroy(publicId, {
    resource_type: "image",
  });

  if (!["ok", "not found"].includes(result.result)) {
    throw new Error("Failed to delete image from Cloudinary.");
  }

  product.images = product.images.filter(
    (image: IProductImage) => image.publicId !== publicId
  ) as typeof product.images;

  await product.save();

  invalidateProductCache(
    product._id.toString(),
    [product.slug]
  );

  return product.images;
}
