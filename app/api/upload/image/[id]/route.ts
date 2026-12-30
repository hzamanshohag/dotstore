
import { NextRequest, NextResponse } from "next/server";

import { authorize } from "@/lib/authorize";
import { connectDB } from "@/lib/mongodb";

import {
  addProductImages,
  deleteProductImage,
} from "@/services/product.service";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

// ============================================
// POST - Upload Product Images (Admin Only)
// ============================================

export async function POST(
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

    const formData = await req.formData();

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

    const images = await addProductImages(id, files);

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

export async function DELETE(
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

    if (
      typeof body.publicId !== "string" ||
      !body.publicId.trim()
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
      id,
      body.publicId.trim()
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
