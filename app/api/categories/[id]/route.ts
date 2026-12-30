
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

import { connectDB } from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";

import {
  getCategoryById,
  updateCategory,
  deleteCategory,
} from "@/services/category.service";

import { updateCategorySchema } from "@/validations/category.validation";

type UserRole = "admin" | "user" | "wholesale";

interface AuthUser {
  userId: string;
  role: UserRole;
}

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

type RouteContext = {
  params: Promise<{ id: string }>;
};

// GET: All authenticated users can view category
export async function GET(
  req: NextRequest,
  { params }: RouteContext
) {
  try {
    const user = await getAuthenticatedUser(req);

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please login." },
        { status: 401 }
      );
    }

    await connectDB();

    const { id } = await params;

    const category = await getCategoryById(id);

    return NextResponse.json(
      {
        success: true,
        message: "Category fetched successfully",
        data: category,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET Category Error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch category",
      },
      { status: 500 }
    );
  }
}

// PATCH: Only admin can update category
export async function PATCH(
  req: NextRequest,
  { params }: RouteContext
) {
  try {
    const user = await getAuthenticatedUser(req);

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please login." },
        { status: 401 }
      );
    }

    if (user.role !== "admin") {
      return NextResponse.json(
        {
          success: false,
          message: "Forbidden. Only admin can update categories.",
        },
        { status: 403 }
      );
    }

    await connectDB();

    const { id } = await params;
    const body = await req.json();

    const validatedData = updateCategorySchema.parse(body);

    const category = await updateCategory(id, validatedData);

    return NextResponse.json(
      {
        success: true,
        message: "Category updated successfully",
        data: category,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("PATCH Category Error:", error);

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

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to update category",
      },
      { status: 500 }
    );
  }
}

// DELETE: Only admin can delete category
export async function DELETE(
  req: NextRequest,
  { params }: RouteContext
) {
  try {
    const user = await getAuthenticatedUser(req);

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please login." },
        { status: 401 }
      );
    }

    if (user.role !== "admin") {
      return NextResponse.json(
        {
          success: false,
          message: "Forbidden. Only admin can delete categories.",
        },
        { status: 403 }
      );
    }

    await connectDB();

    const { id } = await params;

    const result = await deleteCategory(id);

    return NextResponse.json(
      {
        success: true,
        message: result.message,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("DELETE Category Error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to delete category",
      },
      { status: 500 }
    );
  }
}
