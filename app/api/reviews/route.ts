
import { NextRequest, NextResponse } from "next/server";

import { connectDB } from "@/lib/mongodb";
import { authorize } from "@/lib/authorize";

import {
  createProductReview,
  getProductReviews,
} from "@/services/product-review.service";

import {
  createProductReviewSchema,
} from "@/validations/product-review.schema";

// ============================================
// GET - Get Product Reviews (Public)
// ============================================

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);

    const product = searchParams.get("product");
    const page = Number(searchParams.get("page") || 1);
    const limit = Number(searchParams.get("limit") || 10);

    if (!product?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Product slug, ID or SKU is required.",
        },
        { status: 400 }
      );
    }

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 50
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid pagination parameters.",
        },
        { status: 400 }
      );
    }

    const result = await getProductReviews(product, {
      page,
      limit,
    });

    if (!result) {
      return NextResponse.json(
        {
          success: false,
          message: "Product not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Product reviews fetched successfully.",
        data: result.reviews,
        product: result.product,
        pagination: result.pagination,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("GET PRODUCT REVIEWS ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch product reviews.",
      },
      { status: 500 }
    );
  }
}

// ============================================
// POST - Create Product Review (Admin Only)
// ============================================

export async function POST(req: NextRequest) {
  try {
    // 1. Admin authorization
    const auth = await authorize("admin");

    if (!auth.authorized) {
      return auth.response;
    }

    // 2. Connect database
    await connectDB();

    // 3. Read request body
    const body: unknown = await req.json();

    // 4. Validate review data
    const validation =
      createProductReviewSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Review validation failed.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    // 5. Create review
    const review = await createProductReview(
      validation.data
    );

    // 6. Success response
    return NextResponse.json(
      {
        success: true,
        message: "Product review created successfully.",
        data: review,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("CREATE PRODUCT REVIEW ERROR:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Failed to create product review.";

    const status =
      message === "Product not found." ? 404 : 500;

    return NextResponse.json(
      {
        success: false,
        message,
      },
      { status }
    );
  }
}
