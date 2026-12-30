
import { NextRequest, NextResponse } from "next/server";

import { authorize } from "@/lib/authorize";
import { uploadImage } from "@/utils/upload-image";

export async function POST(req: NextRequest) {
  try {
    const auth = await authorize("admin");

    if (!auth.authorized) {
      return auth.response;
    }

    const formData = await req.formData();
    const file = formData.get("image");

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please select an image.",
        },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid image format.",
        },
        { status: 400 }
      );
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        {
          success: false,
          message: "Image must be smaller than 10MB.",
        },
        { status: 400 }
      );
    }

    const image = await uploadImage(file, "dotstore/categories");

    return NextResponse.json(
      {
        success: true,
        message: "Category image uploaded successfully.",
        data: {
          url: image.url,
          publicId: image.publicId,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("CATEGORY IMAGE UPLOAD ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Category image upload failed.",
      },
      { status: 500 }
    );
  }
}
