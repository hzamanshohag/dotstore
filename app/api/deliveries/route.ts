
import { NextRequest, NextResponse } from "next/server";

import { authorize } from "@/lib/authorize";
import { connectDB } from "@/lib/mongodb";

import {
  createDelivery,
  getDeliveries,
} from "@/services/delivery.service";

import {
  createDeliverySchema,
} from "@/validations/delivery.schema";

import { ZodError } from "zod";

// ─── GET: Public / User ───────────────────────────────

export async function GET() {
  try {
    await connectDB();

    const deliveries = await getDeliveries();

    return NextResponse.json(
      {
        success: true,
        message: "Deliveries fetched successfully.",
        data: deliveries,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET DELIVERIES ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch deliveries.",
      },
      { status: 500 }
    );
  }
}

// ─── POST: Admin Only ─────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const auth = await authorize("admin");

    if (!auth.authorized) {
      return auth.response;
    }

    await connectDB();

    const body = await req.json();

    const validatedData = createDeliverySchema.parse(body);

    const delivery = await createDelivery(validatedData);

    return NextResponse.json(
      {
        success: true,
        message: "Delivery created successfully.",
        data: delivery,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("CREATE DELIVERY ERROR:", error);

    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed.",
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
            : "Failed to create delivery.",
      },
      { status: 500 }
    );
  }
}
