
import { NextRequest, NextResponse, connection } from "next/server";
import { Types } from "mongoose";

import { connectDB } from "@/lib/mongodb";
import { authorize } from "@/lib/authorize";
import Product from "@/models/product.model";
import type { IProductImage } from "@/models/product.model";

export async function GET(req: NextRequest) {
  // Keep outside try/catch to avoid swallowing Next.js prerender control flow.
  await connection();

  try {
    const auth = await authorize("admin");

    if (!auth.authorized) {
      return auth.response;
    }

    await connectDB();

    const search = req.nextUrl.searchParams
      .get("search")
      ?.trim();

    if (!search) {
      return NextResponse.json(
        {
          success: false,
          message: "Search keyword is required.",
        },
        { status: 400 }
      );
    }

    const escapedSearch = search.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const regex = new RegExp(escapedSearch, "i");

    const conditions: Record<string, unknown>[] = [
      { "name.en": regex },
      { "name.bn": regex },
      { slug: regex },
      { sku: regex },
    ];

    if (/^[0-9a-fA-F]{24}$/.test(search)) {
      conditions.push({
        _id: new Types.ObjectId(search),
      });
    }

    const products = await Product.find({
      $or: conditions,
    })
      .select("_id name slug sku images")
      .limit(15)
      .lean();

    const data = products.map((product) => ({
      _id: product._id.toString(),
      name: {
        en: product.name.en,
        bn: product.name.bn,
      },
      slug: product.slug,
      sku: product.sku,
      images: (product.images || []).map(
        (image: IProductImage) => ({
          url: image.url,
          publicId: image.publicId,
        })
      ),
    }));

    return NextResponse.json(
      {
        success: true,
        message: "Products fetched successfully.",
        data,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("REVIEW PRODUCT SEARCH ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to search products.",
      },
      { status: 500 }
    );
  }
}
