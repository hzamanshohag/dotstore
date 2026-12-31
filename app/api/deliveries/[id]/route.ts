
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

import { authorize } from "@/lib/authorize";
import { connectDB } from "@/lib/mongodb";

import {
  getDeliveryById,
  updateDelivery,
  deleteDelivery,
} from "@/services/delivery.service";

import {
  updateDeliverySchema,
} from "@/validations/delivery.schema";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

// ─── GET: Public / User ───────────────────────────────

export async function GET(
  _req: NextRequest,
  { params }: RouteContext
) {
  try {
    const { id } = await params;

    await connectDB();

    const delivery = await getDeliveryById(id);

    if (!delivery) {
      return NextResponse.json(
        {
          success: false,
          message: "Delivery not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Delivery fetched successfully.",
        data: delivery,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET DELIVERY ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch delivery.",
      },
      { status: 400 }
    );
  }
}

// ─── PATCH: Admin Only ────────────────────────────────

export async function PATCH(
  req: NextRequest,
  { params }: RouteContext
) {
  try {
    const auth = await authorize("admin");

    if (!auth.authorized) {
      return auth.response;
    }

    const { id } = await params;

    await connectDB();

    const body = await req.json();

    const validatedData = updateDeliverySchema.parse(body);

    const delivery = await updateDelivery(
      id,
      validatedData
    );

    return NextResponse.json(
      {
        success: true,
        message: "Delivery updated successfully.",
        data: delivery,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("UPDATE DELIVERY ERROR:", error);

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

    if (
      error instanceof Error &&
      error.message === "Delivery not found."
    ) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 404 }
      );
    }

    if (
      error instanceof Error &&
      error.message === "Invalid delivery ID."
    ) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update delivery.",
      },
      { status: 500 }
    );
  }
}

// ─── DELETE: Admin Only ───────────────────────────────

export async function DELETE(
  _req: NextRequest,
  { params }: RouteContext
) {
  try {
    const auth = await authorize("admin");

    if (!auth.authorized) {
      return auth.response;
    }

    const { id } = await params;

    await connectDB();

    const result = await deleteDelivery(id);

    return NextResponse.json(
      {
        success: true,
        message: result.message,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("DELETE DELIVERY ERROR:", error);

    if (
      error instanceof Error &&
      error.message === "Delivery not found."
    ) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 404 }
      );
    }

    if (
      error instanceof Error &&
      error.message === "Invalid delivery ID."
    ) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete delivery.",
      },
      { status: 500 }
    );
  }
}
