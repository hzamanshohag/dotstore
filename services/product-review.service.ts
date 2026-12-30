
import "server-only";

import { Types } from "mongoose";
import { cacheTag, revalidateTag } from "next/cache";

import Product from "@/models/product.model";
import ProductReview from "@/models/product-review.model";

import type { IProductReview } from "@/models/product-review.model";
import { serializeData } from "@/lib/serialize";

export interface CreateProductReviewInput {
  productIdentifier: string;
  name: string;
  text: string;
  rating: number;
}

export interface UpdateProductReviewInput {
  name?: string;
  text?: string;
  rating?: number;
}

// ─── Find Product By ID, Slug Or SKU ───────────────────

export async function findProductByIdentifier(
  identifier: string
) {
  const value = identifier.trim();

  if (!value) {
    throw new Error("Product identifier is required.");
  }

  const conditions: Record<string, unknown>[] = [
    { slug: value.toLowerCase() },
    { sku: value.toUpperCase() },
  ];

  if (/^[a-fA-F0-9]{24}$/.test(value)) {
    conditions.push({
      _id: new Types.ObjectId(value),
    });
  }

  const product = await Product.findOne({
    $or: conditions,
  });

  if (!product) {
    throw new Error("Product not found.");
  }

  return product;
}

// ─── Recalculate Product Rating ────────────────────────

async function updateProductRating(productId: string) {
  const result = await ProductReview.aggregate([
    {
      $match: {
        product: new Types.ObjectId(productId),
      },
    },
    {
      $group: {
        _id: "$product",
        totalRatings: { $sum: 1 },
        averageRating: { $avg: "$rating" },
      },
    },
  ]);

  const totalRatings = result[0]?.totalRatings ?? 0;

  const averageRating = result[0]?.averageRating
    ? Number(result[0].averageRating.toFixed(1))
    : 0;

  const product = await Product.findByIdAndUpdate(
    productId,
    {
      totalRatings,
      averageRating,
    },
    {
      new: true,
    }
  );

  if (product) {
    revalidateTag("products", { expire: 0 });

    revalidateTag(
      `product-id-${productId}`,
      { expire: 0 }
    );

    revalidateTag(
      `product-slug-${product.slug}`,
      { expire: 0 }
    );
  }
}

// ─── Create Review ─────────────────────────────────────

export async function createProductReview(
  data: CreateProductReviewInput
) {
  const product = await findProductByIdentifier(
    data.productIdentifier
  );

  const review = await ProductReview.create({
    product: product._id,
    name: data.name,
    text: data.text,
    rating: data.rating,
  });

  await updateProductRating(product._id.toString());

  revalidateTag(
    `product-reviews-${product._id.toString()}`,
    { expire: 0 }
  );

  return review;
}

// ─── Get Public Reviews ────────────────────────────────


export async function getProductReviews(
  identifier: string,
  options?: {
    page?: number;
    limit?: number;
  }
) {
  "use cache";

  const value = identifier.trim();

  const page = Math.max(
    1,
    Number(options?.page) || 1
  );

  const limit = Math.min(
    50,
    Math.max(1, Number(options?.limit) || 10)
  );

  const skip = (page - 1) * limit;

  const conditions: Record<string, unknown>[] = [
    { slug: value.toLowerCase() },
    { sku: value.toUpperCase() },
  ];

  if (/^[a-fA-F0-9]{24}$/.test(value)) {
    conditions.push({
      _id: new Types.ObjectId(value),
    });
  }

  const product = await Product.findOne({
    $or: conditions,
    status: "active",
  })
    .select("_id name slug sku totalRatings averageRating")
    .lean();

  if (!product) {
    return null;
  }

  const productId = product._id.toString();

  cacheTag(
    "reviews",
    `product-reviews-${productId}`
  );

  const [reviews, total] = await Promise.all([
    ProductReview.find({
      product: product._id,
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select("name text rating createdAt updatedAt")
      .lean(),

    ProductReview.countDocuments({
      product: product._id,
    }),
  ]);

  // Convert MongoDB values into plain JSON-compatible objects.
  const serializedProduct = serializeData({
    ...product,
    _id: productId,
  });

  const serializedReviews = reviews.map((review) =>
    serializeData({
      ...review,
      _id: review._id.toString(),
      createdAt: review.createdAt,
      updatedAt: review.updatedAt,
    })
  );

  return {
    product: serializedProduct,
    reviews: serializedReviews,

    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    },
  };
}


// ─── Get Review By ID ──────────────────────────────────

export async function getProductReviewById(id: string) {
  if (!Types.ObjectId.isValid(id)) {
    throw new Error("Invalid review ID.");
  }

  return ProductReview.findById(id);
}

// ─── Update Review ─────────────────────────────────────

export async function updateProductReview(
  id: string,
  data: UpdateProductReviewInput
) {
  if (!Types.ObjectId.isValid(id)) {
    throw new Error("Invalid review ID.");
  }

  const review = await ProductReview.findById(id);

  if (!review) {
    throw new Error("Review not found.");
  }

  if (data.name !== undefined) {
    review.name = data.name;
  }

  if (data.text !== undefined) {
    review.text = data.text;
  }

  if (data.rating !== undefined) {
    review.rating = data.rating;
  }

  await review.save();

  await updateProductRating(review.product.toString());

  revalidateTag(
    `product-reviews-${review.product.toString()}`,
    { expire: 0 }
  );

  return review;
}

// ─── Delete Review ─────────────────────────────────────

export async function deleteProductReview(id: string) {
  if (!Types.ObjectId.isValid(id)) {
    throw new Error("Invalid review ID.");
  }

  const review = await ProductReview.findById(id);

  if (!review) {
    throw new Error("Review not found.");
  }

  const productId = review.product.toString();

  await review.deleteOne();

  await updateProductRating(productId);

  revalidateTag(
    `product-reviews-${productId}`,
    { expire: 0 }
  );

  return {
    message: "Review deleted successfully.",
  };
}
