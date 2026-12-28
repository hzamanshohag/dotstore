
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { ZodError } from "zod";

import { connectDB } from "@/lib/mongodb";
import { getApiUser } from "@/lib/auth-guard";
import User from "@/models/User";
import { updateUser } from "@/services/user.service";
import { updateUserSchema } from "@/validations/user.schema";

type Context = {
  params: Promise<{ id: string }>;
};

// ============================================
// AUTHORIZATION
// ============================================

async function authorizeUserAccess(targetUserId: string) {
  const authUser = await getApiUser();

  if (!authUser) {
    return {
      error: NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Please login first.",
        },
        { status: 401 }
      ),
    };
  }

  if (authUser.role === "admin") {
    return { authUser };
  }

  if (authUser.id !== targetUserId) {
    return {
      error: NextResponse.json(
        {
          success: false,
          message: "You can only access your own profile.",
        },
        { status: 403 }
      ),
    };
  }

  return { authUser };
}

// ============================================
// OBJECT ID VALIDATION
// ============================================

function isValidUserId(id: string) {
  return mongoose.Types.ObjectId.isValid(id);
}

// ============================================
// GET USER
// ============================================

export async function GET(
  req: NextRequest,
  { params }: Context
) {
  try {
    await connectDB();

    const { id } = await params;

    if (!isValidUserId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid user ID.",
        },
        { status: 400 }
      );
    }

    const access = await authorizeUserAccess(id);

    if (access.error) {
      return access.error;
    }

    const user = await User.findById(id)
      .select("-password")
      .lean();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "User fetched successfully.",
      data: user,
    });

  } catch (error) {
    console.error("GET USER ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch user.",
      },
      { status: 500 }
    );
  }
}

// ============================================
// PATCH USER
// ============================================

export async function PATCH(
  req: NextRequest,
  { params }: Context
) {
  try {
    console.log("========== UPDATE USER STARTED ==========");

    await connectDB();

    const { id } = await params;

    // Validate ID
    if (!isValidUserId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid user ID.",
        },
        { status: 400 }
      );
    }

    // Authentication
    const access = await authorizeUserAccess(id);

    if (access.error) {
      return access.error;
    }

    const authUser = access.authUser;

    // Check existing user
    const existingUser = await User.findById(id);

    if (!existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found.",
        },
        { status: 404 }
      );
    }

    // ========================================
    // READ FORMDATA
    // ========================================

    const formData = await req.formData();

    const rawData: Record<string, string> = {};

    formData.forEach((value, key) => {
      if (typeof value === "string") {
        rawData[key] = value;
      }
    });

    console.log("FORM DATA FIELDS:", Object.keys(rawData));

    // ========================================
    // ZOD VALIDATION
    // ========================================

    const validatedData = updateUserSchema.parse(rawData);

    // ========================================
    // PROTECT SENSITIVE FIELDS
    // ========================================

    if (
      authUser.role !== "admin" &&
      (
        "role" in validatedData ||
        "status" in validatedData ||
        "isEmailVerified" in validatedData ||
        "isPhoneVerified" in validatedData
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "You are not allowed to update these fields.",
        },
        { status: 403 }
      );
    }

    // ========================================
    // NORMALIZE EMAIL AND PHONE
    // ========================================

    const normalizedEmail =
      validatedData.email !== undefined
        ? validatedData.email.trim().toLowerCase()
        : undefined;

    const normalizedPhone =
      validatedData.phone !== undefined
        ? validatedData.phone.trim()
        : undefined;

    // ========================================
    // DUPLICATE EMAIL CHECK
    // ========================================

    if (normalizedEmail) {
      const duplicateEmail = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: id },
      }).select("_id");

      if (duplicateEmail) {
        return NextResponse.json(
          {
            success: false,
            message: "Email already exists. Please use another email.",
          },
          { status: 409 }
        );
      }
    }

    // ========================================
    // DUPLICATE PHONE CHECK
    // ========================================

    if (normalizedPhone) {
      const duplicatePhone = await User.findOne({
        phone: normalizedPhone,
        _id: { $ne: id },
      }).select("_id");

      if (duplicatePhone) {
        return NextResponse.json(
          {
            success: false,
            message: "Phone number already exists. Please use another phone number.",
          },
          { status: 409 }
        );
      }
    }

    // ========================================
    // AVATAR VALIDATION
    // ========================================

    const avatarEntry = formData.get("avatar");

    let avatarFile: File | undefined;

    if (avatarEntry instanceof File && avatarEntry.size > 0) {
      avatarFile = avatarEntry;

      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
      ];

      if (!allowedTypes.includes(avatarFile.type)) {
        return NextResponse.json(
          {
            success: false,
            message: "Only JPG, PNG and WEBP images are allowed.",
          },
          { status: 400 }
        );
      }

      if (avatarFile.size > 5 * 1024 * 1024) {
        return NextResponse.json(
          {
            success: false,
            message: "Avatar image must be smaller than 5 MB.",
          },
          { status: 400 }
        );
      }
    }

    console.log("AVATAR SELECTED:", Boolean(avatarFile));

    // ========================================
    // PREPARE UPDATE DATA
    // ========================================

    const updateData = {
      ...validatedData,

      ...(normalizedEmail !== undefined && {
        email: normalizedEmail,
      }),

      ...(normalizedPhone !== undefined && {
        phone: normalizedPhone,
      }),
    };

    // ========================================
    // UPDATE USER
    // ========================================

    console.log("UPDATING USER:", id);

    const updatedUser = await updateUser(
      id,
      updateData,
      avatarFile
    );

    if (!updatedUser) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found or update failed.",
        },
        { status: 404 }
      );
    }

    console.log("USER UPDATED SUCCESSFULLY");

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully.",
      data: updatedUser,
    });

  } catch (error: unknown) {
    // ========================================
    // DETAILED ERROR LOGGING
    // ========================================

    console.error("========== UPDATE USER ERROR ==========");
    console.error(error);

    if (error instanceof Error) {
      console.error("ERROR MESSAGE:", error.message);
      console.error("ERROR STACK:", error.stack);
    }

    console.error("=======================================");

    // Zod validation error
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed.",
          errors: error.flatten(),
        },
        { status: 400 }
      );
    }

    // MongoDB duplicate key error
    const mongoError = error as {
      code?: number;
      keyPattern?: Record<string, number>;
    };

    if (mongoError.code === 11000) {
      if (mongoError.keyPattern?.email) {
        return NextResponse.json(
          {
            success: false,
            message: "Email already exists.",
          },
          { status: 409 }
        );
      }

      if (mongoError.keyPattern?.phone) {
        return NextResponse.json(
          {
            success: false,
            message: "Phone number already exists.",
          },
          { status: 409 }
        );
      }

      return NextResponse.json(
        {
          success: false,
          message: "Duplicate information already exists.",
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
            : "Internal server error.",
      },
      { status: 500 }
    );
  }
}

// DELETE USER

export async function DELETE(
  req: NextRequest,
  { params }: Context
) {
  try {
    await connectDB();

    const { id } = await params;

    if (!isValidUserId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid user ID.",
        },
        { status: 400 }
      );
    }

    const access = await authorizeUserAccess(id);

    if (access.error) {
      return access.error;
    }

    const deletedUser = await User.findByIdAndDelete(id);

    if (!deletedUser) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "User deleted successfully.",
    });

  } catch (error) {
    console.error("DELETE USER ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to delete user.",
      },
      { status: 500 }
    );
  }
}
