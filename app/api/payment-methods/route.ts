
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

import { authorize } from "@/lib/authorize";
import { connectDB } from "@/lib/mongodb";

import {
  createPaymentMethod,
  getPaymentMethods,
} from "@/services/payment-method.service";

import {
  createPaymentMethodSchema,
} from "@/validations/payment-method.schema";

// ============================================
// GET - PUBLIC
// Active payment methods only
// ============================================

export async function GET() {
  try {
    const paymentMethods = await getPaymentMethods();

    return NextResponse.json({
      success: true,
      message: "Payment methods fetched successfully",
      data: paymentMethods,
    });
  } catch (error) {
    console.error("GET PAYMENT METHODS ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch payment methods",
      },
      { status: 500 }
    );
  }
}

// ============================================
// POST - ADMIN ONLY
// Create payment method
// ============================================

export async function POST(req: NextRequest) {
  try {
    await authorize("admin");
    await connectDB();

    const body = await req.json();

    const validatedData = createPaymentMethodSchema.parse(body);

    const paymentMethod = await createPaymentMethod(validatedData);

    return NextResponse.json(
      {
        success: true,
        message: "Payment method created successfully",
        data: paymentMethod,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("CREATE PAYMENT METHOD ERROR:", error);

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

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to create payment method",
      },
      { status: 500 }
    );
  }
}
