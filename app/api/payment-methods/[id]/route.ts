
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

import { authorize } from "@/lib/authorize";

import {
  deletePaymentMethod,
  getPaymentMethodById,
  updatePaymentMethod,
} from "@/services/payment-method.service";

import {
  updatePaymentMethodSchema,
} from "@/validations/payment-method.schema";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

// ============================================
// GET - PUBLIC
// ============================================

export async function GET(
  _req: NextRequest,
  { params }: RouteContext
) {
  try {
    const { id } = await params;

    const paymentMethod = await getPaymentMethodById(id);

    if (!paymentMethod) {
      return NextResponse.json(
        {
          success: false,
          message: "Payment method not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: paymentMethod,
    });
  } catch (error) {
    console.error("GET PAYMENT METHOD ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch payment method",
      },
      { status: 500 }
    );
  }
}

// ============================================
// PATCH - ADMIN ONLY
// ============================================

export async function PATCH(
  req: NextRequest,
  { params }: RouteContext
) {
  try {
    await authorize("admin");

    const { id } = await params;

    const body = await req.json();

    const validatedData = updatePaymentMethodSchema.parse(body);

    const paymentMethod = await updatePaymentMethod(
      id,
      validatedData
    );

    return NextResponse.json({
      success: true,
      message: "Payment method updated successfully",
      data: paymentMethod,
    });
  } catch (error) {
    console.error("UPDATE PAYMENT METHOD ERROR:", error);

    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: error.flatten(),
        },
        { status: 400 }
      );
    }

    const message =
      error instanceof Error ? error.message : "";

    const status =
      message === "Payment method not found"
        ? 404
        : message === "Invalid payment method ID"
          ? 400
          : 500;

    return NextResponse.json(
      {
        success: false,
        message: message || "Failed to update payment method",
      },
      { status }
    );
  }
}

// ============================================
// DELETE - ADMIN ONLY
// ============================================

export async function DELETE(
  _req: NextRequest,
  { params }: RouteContext
) {
  try {
    await authorize("admin");

    const { id } = await params;

    const result = await deletePaymentMethod(id);

    return NextResponse.json(result);
  } catch (error) {
    console.error("DELETE PAYMENT METHOD ERROR:", error);

    const message =
      error instanceof Error ? error.message : "";

    const status =
      message === "Payment method not found"
        ? 404
        : message === "Invalid payment method ID"
          ? 400
          : 500;

    return NextResponse.json(
      {
        success: false,
        message: message || "Failed to delete payment method",
      },
      { status }
    );
  }
}
