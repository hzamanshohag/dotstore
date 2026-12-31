
import { NextResponse } from "next/server";

import { authorize } from "@/lib/authorize";

import {
  getAllPaymentMethods,
} from "@/services/payment-method.service";

// ============================================
// GET - ADMIN ONLY
// All payment methods
// ============================================

export async function GET() {
  try {
    await authorize("admin");

    const paymentMethods = await getAllPaymentMethods();

    return NextResponse.json({
      success: true,
      message: "All payment methods fetched successfully",
      data: paymentMethods,
    });
  } catch (error) {
    console.error("GET ADMIN PAYMENT METHODS ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch payment methods",
      },
      { status: 500 }
    );
  }
}
