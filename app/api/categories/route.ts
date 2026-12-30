
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { connectDB } from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import {
  createCategory,
  getCategories,
  getCategoryBySlug,
} from "@/services/category.service";

import { createCategorySchema } from "@/validations/category.validation";

type UserRole = "admin" | "user" | "wholesale";

interface AuthUser {
  userId: string;
  role: UserRole;
}

// API authentication helper
const getAuthenticatedUser = async (
  req: NextRequest
): Promise<AuthUser | null> => {
  try {
    const token = req.cookies.get("auth_token")?.value;

    if (!token) return null;

    const payload = await verifyToken(token);

    if (
      !payload ||
      typeof payload.userId !== "string" ||
      !["admin", "user", "wholesale"].includes(
        payload.role as string
      )
    ) {
      return null;
    }

    return {
      userId: payload.userId,
      role: payload.role as UserRole,
    };
  } catch {
    return null;
  }
};

// GET: All authenticated users can get categories

export async function GET(req: NextRequest) {
  try {
    // Authentication
    const user = await getAuthenticatedUser(req);

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Please login first.",
        },
        { status: 401 }
      );
    }

    await connectDB();

    const { searchParams } = new URL(req.url);

    const slug = searchParams.get("slug");
    const lang = searchParams.get("lang") || "en";

    // Get category by slug
    if (slug) {
      if (lang !== "en" && lang !== "bn") {
        return NextResponse.json(
          {
            success: false,
            message: "Language must be en or bn",
          },
          { status: 400 }
        );
      }

      const category = await getCategoryBySlug(
        slug,
        lang
      );

      return NextResponse.json(
        {
          success: true,
          message: "Category fetched successfully",
          data: category,
        },
        { status: 200 }
      );
    }

    // Get all categories
    const categories = await getCategories();

    return NextResponse.json(
      {
        success: true,
        message: "Categories fetched successfully",
        data: categories,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET Categories Error:", error);

    if (
      error instanceof Error &&
      error.message === "Category not found"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch categories",
      },
      { status: 500 }
    );
  }
}


// POST: Only admin can create categories
export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Please login first.",
        },
        { status: 401 }
      );
    }

    if (user.role !== "admin") {
      return NextResponse.json(
        {
          success: false,
          message: "Forbidden. Only admin can create categories.",
        },
        { status: 403 }
      );
    }

    await connectDB();

    const body = await req.json();

    const validatedData = createCategorySchema.parse(body);

    const category = await createCategory(validatedData);

    return NextResponse.json(
      {
        success: true,
        message: "Category created successfully",
        data: category,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST Category Error:", error);

    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: error.issues,
        },
        { status: 400 }
      );
    }

    if (
      error instanceof Error &&
      error.message === "Parent category not found"
    ) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 404 }
      );
    }

    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Category slug already exists",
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
            : "Failed to create category",
      },
      { status: 500 }
    );
  }
}
