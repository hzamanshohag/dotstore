
import { NextRequest, NextResponse } from "next/server";

import { connectDB } from "@/lib/mongodb";
import { authorize } from "@/lib/authorize";

import {
  createProduct,
  getProducts,
  type CreateProductInput,
} from "@/services/product.service";

// ============================================
// GET - Get All Active Products
// ============================================

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);

    const page = Number(searchParams.get("page") || 1);
    const limit = Number(searchParams.get("limit") || 12);

    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || undefined;

    const flashSaleParam = searchParams.get("flashSale");

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid pagination parameters.",
        },
        { status: 400 }
      );
    }

    let flashSale: boolean | undefined;

    if (flashSaleParam !== null) {
      if (
        flashSaleParam !== "true" &&
        flashSaleParam !== "false"
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "flashSale must be true or false.",
          },
          { status: 400 }
        );
      }

      flashSale = flashSaleParam === "true";
    }

    const result = await getProducts({
      page,
      limit,
      search,
      category,
      flashSale,
      status: "active",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Products fetched successfully.",
        data: result.products,
        pagination: result.pagination,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("GET PRODUCTS ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch products.",
      },
      { status: 500 }
    );
  }
}

// ============================================
// POST - Create New Product (Admin Only)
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
    const body = await req.json();

    // 4. Validate product name
    if (
      !body.name ||
      typeof body.name.en !== "string" ||
      !body.name.en.trim() ||
      typeof body.name.bn !== "string" ||
      !body.name.bn.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Product name is required in English and Bangla.",
        },
        { status: 400 }
      );
    }

    // 5. Validate slug and SKU
    if (
      typeof body.slug !== "string" ||
      !body.slug.trim() ||
      typeof body.sku !== "string" ||
      !body.sku.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Product slug and SKU are required.",
        },
        { status: 400 }
      );
    }

    // 6. Validate price
    if (
      typeof body.price !== "number" ||
      !Number.isFinite(body.price) ||
      body.price < 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "A valid product price is required.",
        },
        { status: 400 }
      );
    }

    // 7. Validate category
    if (
      typeof body.category !== "string" ||
      !body.category.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Product category is required.",
        },
        { status: 400 }
      );
    }

    // 8. Prepare product data
    const productData: CreateProductInput = {
      name: {
        en: body.name.en.trim(),
        bn: body.name.bn.trim(),
      },

      slug: body.slug.trim().toLowerCase(),
      sku: body.sku.trim().toUpperCase(),

      price: body.price,
      discountPrice: Number(body.discountPrice) || 0,
      wholesalePrice: Number(body.wholesalePrice) || 0,
      currency: body.currency || "BDT",

      colorFamily: Array.isArray(body.colorFamily)
        ? body.colorFamily
        : [],

      totalQuantity: Number(body.totalQuantity) || 0,

      productDetails: {
        en: body.productDetails?.en || "",
        bn: body.productDetails?.bn || "",
      },

      specificationsOf:
        body.specificationsOf &&
        typeof body.specificationsOf === "object" &&
        !Array.isArray(body.specificationsOf)
          ? body.specificationsOf
          : {},

      flashSale: Boolean(body.flashSale),

      category: body.category.trim(),

      status:
        body.status === "inactive" ? "inactive" : "active",
    };

    // 9. Create product
    const product = await createProduct(productData);

    // 10. Success response
    return NextResponse.json(
      {
        success: true,
        message: "Product created successfully.",
        data: {
          _id: product._id.toString(),
          name: product.name,
          slug: product.slug,
          sku: product.sku,
          price: product.price,
          discountPrice: product.discountPrice,
          wholesalePrice: product.wholesalePrice,
          currency: product.currency,
          images: product.images,
          colorFamily: product.colorFamily,
          totalQuantity: product.totalQuantity,
          productDetails: product.productDetails,
          specificationsOf: Object.fromEntries(
            product.specificationsOf
          ),
          flashSale: product.flashSale,
          category: product.category.toString(),
          categoryPath: product.categoryPath,
          status: product.status,
          createdAt: product.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("CREATE PRODUCT ERROR:", error);

    // Duplicate SKU or slug
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Product SKU or slug already exists.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to create product.",
      },
      { status: 500 }
    );
  }
}


