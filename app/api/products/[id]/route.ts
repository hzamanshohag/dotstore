
import { NextRequest, NextResponse } from "next/server";

import { connectDB } from "@/lib/mongodb";
import { authorize } from "@/lib/authorize";

import {
  deleteProduct,
  getProductById,
  updateProduct,
} from "@/services/product.service";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

// ============================================
// GET - Public Product Details
// ============================================

export async function GET(
  _req: NextRequest,
  { params }: RouteContext
) {
  try {
    await connectDB();

    const { id } = await params;

    const product = await getProductById(id);

    if (!product || product.status !== "active") {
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
        message: "Product fetched successfully.",
        data: product,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("GET PRODUCT ERROR:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Failed to fetch product.";

    return NextResponse.json(
      {
        success: false,
        message,
      },
      {
        status:
          message === "Invalid product ID." ? 400 : 500,
      }
    );
  }
}

// ============================================
// PATCH - Admin Update Product
// ============================================

export async function PATCH(
  req: NextRequest,
  { params }: RouteContext
) {
  try {
    const auth = await authorize("admin");

    if (!auth.authorized) {
      return auth.response;
    }

    await connectDB();

    const { id } = await params;
    const body = await req.json();

    const product = await updateProduct(id, body);

    return NextResponse.json(
      {
        success: true,
        message: "Product updated successfully.",
        data: product,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("UPDATE PRODUCT ERROR:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Failed to update product.";

    const duplicate =
      message.includes("duplicate key") ||
      message.includes("E11000");

    let status = 400;

    if (duplicate) status = 409;
    else if (message === "Product not found.") status = 404;

    return NextResponse.json(
      {
        success: false,
        message: duplicate
          ? "Product slug or SKU already exists."
          : message,
      },
      { status }
    );
  }
}

// ============================================
// DELETE - Admin Delete Product
// ============================================

export async function DELETE(
  _req: NextRequest,
  { params }: RouteContext
) {
  try {
    const auth = await authorize("admin");

    if (!auth.authorized) {
      return auth.response;
    }

    await connectDB();

    const { id } = await params;

    const result = await deleteProduct(id);

    return NextResponse.json(
      {
        success: true,
        message: result.message,
        data: result,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("DELETE PRODUCT ERROR:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Failed to delete product.";

    return NextResponse.json(
      {
        success: false,
        message,
      },
      {
        status:
          message === "Product not found."
            ? 404
            : message === "Invalid product ID."
              ? 400
              : 500,
      }
    );
  }
}
