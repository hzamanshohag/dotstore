
import "server-only";

import { Types } from "mongoose";
import { cacheTag, revalidateTag } from "next/cache";

import PaymentMethod from "@/models/payment-method.model";
import { connectDB } from "@/lib/mongodb";

import type {
  CreatePaymentMethodInput,
  UpdatePaymentMethodInput,
} from "@/validations/payment-method.schema";

// ============================================
// CACHE TAGS
// ============================================

const PAYMENT_METHODS_CACHE_TAG = "payment-methods";

const paymentMethodIdCacheTag = (id: string) =>
  `payment-method-id-${id}`;

// ============================================
// CACHE INVALIDATION
// ============================================

export function invalidatePaymentMethodCache(id?: string) {
  revalidateTag(PAYMENT_METHODS_CACHE_TAG, { expire: 0 });

  if (id) {
    revalidateTag(paymentMethodIdCacheTag(id), { expire: 0 });
  }
}

// ============================================
// CACHE SAFE DATA
// ============================================

function toCacheSafe<T>(data: T): T {
  return JSON.parse(JSON.stringify(data)) as T;
}

// ============================================
// CREATE PAYMENT METHOD
// ADMIN
// ============================================

export async function createPaymentMethod(
  data: CreatePaymentMethodInput
) {
  await connectDB();

  const paymentMethod = await PaymentMethod.create({
    name: data.name,

    instruction: {
      en: data.instruction?.en ?? "",
      bn: data.instruction?.bn ?? "",
    },

    phone: data.phone ?? "",

    sortOrder: data.sortOrder ?? 0,

    discountPercentage: data.discountPercentage ?? 0,

    status: data.status ?? "active",
  });

  invalidatePaymentMethodCache(paymentMethod._id.toString());

  return toCacheSafe(paymentMethod.toObject());
}

// ============================================
// GET ACTIVE PAYMENT METHODS
// PUBLIC
// ============================================

export async function getPaymentMethods() {
  "use cache";

  cacheTag(PAYMENT_METHODS_CACHE_TAG);

  await connectDB();

  const paymentMethods = await PaymentMethod.find({
    status: "active",
  })
    .sort({
      sortOrder: 1,
      createdAt: -1,
    })
    .lean();

  return toCacheSafe(paymentMethods);
}

// ============================================
// GET ALL PAYMENT METHODS
// ADMIN
// ============================================

export async function getAllPaymentMethods() {
  "use cache";

  cacheTag(PAYMENT_METHODS_CACHE_TAG);

  await connectDB();

  const paymentMethods = await PaymentMethod.find({})
    .sort({
      sortOrder: 1,
      createdAt: -1,
    })
    .lean();

  return toCacheSafe(paymentMethods);
}

// ============================================
// GET PAYMENT METHOD BY ID
// PUBLIC - ACTIVE ONLY
// ============================================

export async function getPaymentMethodById(id: string) {
  "use cache";

  cacheTag(PAYMENT_METHODS_CACHE_TAG);
  cacheTag(paymentMethodIdCacheTag(id));

  if (!Types.ObjectId.isValid(id)) {
    return null;
  }

  await connectDB();

  const paymentMethod = await PaymentMethod.findOne({
    _id: id,
    status: "active",
  }).lean();

  return paymentMethod ? toCacheSafe(paymentMethod) : null;
}

// ============================================
// UPDATE PAYMENT METHOD
// ADMIN
// ============================================

export async function updatePaymentMethod(
  id: string,
  data: UpdatePaymentMethodInput
) {
  await connectDB();

  if (!Types.ObjectId.isValid(id)) {
    throw new Error("Invalid payment method ID");
  }

  const paymentMethod = await PaymentMethod.findById(id);

  if (!paymentMethod) {
    throw new Error("Payment method not found");
  }

  if (data.name !== undefined) {
    paymentMethod.name = data.name;
  }

  if (data.instruction !== undefined) {
    paymentMethod.instruction = {
      en: data.instruction.en,
      bn: data.instruction.bn,
    };
  }

  if (data.phone !== undefined) {
    paymentMethod.phone = data.phone;
  }

  if (data.sortOrder !== undefined) {
    paymentMethod.sortOrder = data.sortOrder;
  }

  if (data.discountPercentage !== undefined) {
    paymentMethod.discountPercentage = data.discountPercentage;
  }

  if (data.status !== undefined) {
    paymentMethod.status = data.status;
  }

  await paymentMethod.save();

  invalidatePaymentMethodCache(id);

  return toCacheSafe(paymentMethod.toObject());
}

// ============================================
// DELETE PAYMENT METHOD
// ADMIN
// ============================================

export async function deletePaymentMethod(id: string) {
  await connectDB();

  if (!Types.ObjectId.isValid(id)) {
    throw new Error("Invalid payment method ID");
  }

  const paymentMethod = await PaymentMethod.findById(id);

  if (!paymentMethod) {
    throw new Error("Payment method not found");
  }

  await paymentMethod.deleteOne();

  invalidatePaymentMethodCache(id);

  return {
    success: true,
    message: "Payment method deleted successfully",
  };
}
