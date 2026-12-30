
import { NextRequest, NextResponse } from "next/server";

import { connectDB } from "@/lib/mongodb";
import { authorize } from "@/lib/authorize";

import {
  updateProductReview,
  deleteProductReview,
} from "@/services/product-review.service";

import {
  updateProductReviewSchema,
} from "@/validations/product-review.schema";

interface ReviewRouteContext {
  params: Promise<{
    id: string;
  }>;
}

// ============================================
// PATCH - Update Product Review (Admin Only)
// ============================================

export async function PATCH(
  req: NextRequest,
  { params }: ReviewRouteContext
) {
  try {
    // 1. Admin authorization
    const auth = await authorize("admin");

    if (!auth.authorized) {
      return auth.response;
    }

    // 2. Connect database
    await connectDB();

    // 3. Get review ID
    const { id } = await params;

    // 4. Read body
    const body: unknown = await req.json();

    // 5. Validate data
    const validation =
      updateProductReviewSchema.safeParse(body);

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

    // 6. Update review
    const review = await updateProductReview(
      id,
      validation.data
    );

    // 7. Success response
    return NextResponse.json(
      {
        success: true,
        message: "Product review updated successfully.",
        data: review,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("UPDATE PRODUCT REVIEW ERROR:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Failed to update product review.";

    const status =
      message === "Review not found." ||
      message === "Invalid review ID."
        ? 404
        : 500;

    return NextResponse.json(
      {
        success: false,
        message,
      },
      { status }
    );
  }
}

// ============================================
// DELETE - Delete Product Review (Admin Only)
// ============================================

export async function DELETE(
  _req: NextRequest,
  { params }: ReviewRouteContext
) {
  try {
    // 1. Admin authorization
    const auth = await authorize("admin");

    if (!auth.authorized) {
      return auth.response;
    }

    // 2. Connect database
    await connectDB();

    // 3. Get review ID
    const { id } = await params;

    // 4. Delete review
    const result = await deleteProductReview(id);

    // 5. Success response
    return NextResponse.json(
      {
        success: true,
        message: result.message,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("DELETE PRODUCT REVIEW ERROR:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Failed to delete product review.";

    const status =
      message === "Review not found." ||
      message === "Invalid review ID."
        ? 404
        : 500;

    return NextResponse.json(
      {
        success: false,
        message,
      },
      { status }
    );
  }
}
