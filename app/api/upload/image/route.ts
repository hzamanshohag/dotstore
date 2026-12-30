
import { NextRequest, NextResponse } from "next/server";

import { authorize } from "@/lib/authorize";
import { connectDB } from "@/lib/mongodb";

import {
  addProductImages,
  deleteProductImage,
} from "@/services/product.service";

// ============================================
// POST - Upload Product Images (Admin Only)
// ============================================

export async function POST(req: NextRequest) {
  try {
    const auth = await authorize("admin");

    if (!auth.authorized) {
      return auth.response;
    }

    await connectDB();

    const formData = await req.formData();

    const productId = formData.get("productId");

    if (
      typeof productId !== "string" ||
      !productId.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Product ID is required.",
        },
        { status: 400 }
      );
    }

    const files = formData
      .getAll("images")
      .filter((item): item is File => item instanceof File);

    if (files.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Please select at least one image.",
        },
        { status: 400 }
      );
    }

    if (files.length > 10) {
      return NextResponse.json(
        {
          success: false,
          message: "Maximum 10 images allowed.",
        },
        { status: 400 }
      );
    }

    const images = await addProductImages(
      productId.trim(),
      files
    );

    return NextResponse.json(
      {
        success: true,
        message: "Product images uploaded successfully.",
        data: images,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("PRODUCT IMAGE UPLOAD ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Image upload failed.",
      },
      { status: 500 }
    );
  }
}

// ============================================
// DELETE - Delete Product Image (Admin Only)
// ============================================

export async function DELETE(req: NextRequest) {
  try {
    const auth = await authorize("admin");

    if (!auth.authorized) {
      return auth.response;
    }

    await connectDB();

    const body = await req.json();

    const { productId, publicId } = body;

    if (
      typeof productId !== "string" ||
      !productId.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Product ID is required.",
        },
        { status: 400 }
      );
    }

    if (
      typeof publicId !== "string" ||
      !publicId.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Image publicId is required.",
        },
        { status: 400 }
      );
    }

    const images = await deleteProductImage(
      productId.trim(),
      publicId.trim()
    );

    return NextResponse.json(
      {
        success: true,
        message: "Product image deleted successfully.",
        data: images,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("PRODUCT IMAGE DELETE ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Image deletion failed.",
      },
      { status: 500 }
    );
  }
}
