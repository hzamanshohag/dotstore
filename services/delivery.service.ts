
import "server-only";

import { Types } from "mongoose";
import { cacheTag, revalidateTag } from "next/cache";

import Delivery from "@/models/delivery.model";
import { connectDB } from "@/lib/mongodb";

import type {
  CreateDeliveryInput,
  UpdateDeliveryInput,
} from "@/validations/delivery.schema";

// ============================================
// CACHE TAGS
// ============================================

const DELIVERY_CACHE_TAG = "deliveries";

const deliveryIdCacheTag = (id: string) => `delivery-id-${id}`;

// ============================================
// CACHE INVALIDATION
// ============================================

export function invalidateDeliveryCache(id?: string) {
  revalidateTag(DELIVERY_CACHE_TAG, { expire: 0 });

  if (id) {
    revalidateTag(deliveryIdCacheTag(id), { expire: 0 });
  }
}

// ============================================
// CACHE SAFE DATA
// ============================================

function toCacheSafe<T>(data: T): T {
  return JSON.parse(JSON.stringify(data)) as T;
}

// ============================================
// CREATE DELIVERY
// ============================================

export async function createDelivery(data: CreateDeliveryInput) {
  await connectDB();

  const delivery = await Delivery.create({
    name: data.name,

    shippingCharge: data.shippingCharge,

    freeDelivery: {
      enabled: data.freeDelivery?.enabled ?? false,
      minimumOrderAmount:
        data.freeDelivery?.minimumOrderAmount ?? 0,
    },

    isOffer: data.isOffer ?? false,

    // Save offerLabel only when offer is enabled.
    offerLabel: data.isOffer
      ? {
          en: data.offerLabel?.en?.trim() ?? "",
          bn: data.offerLabel?.bn?.trim() ?? "",
        }
      : undefined,

    sortOrder: data.sortOrder ?? 0,

    status: data.status ?? "active",
  });

  invalidateDeliveryCache(delivery._id.toString());

  return toCacheSafe(delivery.toObject());
}

// ============================================
// GET ACTIVE DELIVERIES
// PUBLIC
// ============================================

export async function getDeliveries() {
  "use cache";

  cacheTag(DELIVERY_CACHE_TAG);

  await connectDB();

  const deliveries = await Delivery.find({
    status: "active",
  })
    .sort({
      sortOrder: 1,
      createdAt: -1,
    })
    .lean();

  return toCacheSafe(deliveries);
}

// ============================================
// GET ALL DELIVERIES
// ADMIN
// ============================================

export async function getAllDeliveries() {
  "use cache";

  cacheTag(DELIVERY_CACHE_TAG);

  await connectDB();

  const deliveries = await Delivery.find({})
    .sort({
      sortOrder: 1,
      createdAt: -1,
    })
    .lean();

  return toCacheSafe(deliveries);
}

// ============================================
// GET DELIVERY BY ID
// PUBLIC - ACTIVE ONLY
// ============================================

export async function getDeliveryById(id: string) {
  "use cache";

  cacheTag(DELIVERY_CACHE_TAG);
  cacheTag(deliveryIdCacheTag(id));

  if (!Types.ObjectId.isValid(id)) {
    return null;
  }

  await connectDB();

  const delivery = await Delivery.findOne({
    _id: id,
    status: "active",
  }).lean();

  if (!delivery) {
    return null;
  }

  return toCacheSafe(delivery);
}

// ============================================
// GET DELIVERY BY ID
// ADMIN - ACTIVE OR INACTIVE
// ============================================

export async function getDeliveryByIdAdmin(id: string) {
  "use cache";

  cacheTag(DELIVERY_CACHE_TAG);
  cacheTag(deliveryIdCacheTag(id));

  if (!Types.ObjectId.isValid(id)) {
    return null;
  }

  await connectDB();

  const delivery = await Delivery.findById(id).lean();

  if (!delivery) {
    return null;
  }

  return toCacheSafe(delivery);
}

// ============================================
// UPDATE DELIVERY
// ============================================

export async function updateDelivery(
  id: string,
  data: UpdateDeliveryInput
) {
  await connectDB();

  if (!Types.ObjectId.isValid(id)) {
    throw new Error("Invalid delivery ID");
  }

  const delivery = await Delivery.findById(id);

  if (!delivery) {
    throw new Error("Delivery not found");
  }

  // BASIC FIELDS

  if (data.name !== undefined) {
    delivery.name = data.name;
  }

  if (data.shippingCharge !== undefined) {
    delivery.shippingCharge = data.shippingCharge;
  }

  if (data.freeDelivery !== undefined) {
    delivery.freeDelivery = {
      enabled:
        data.freeDelivery.enabled ??
        delivery.freeDelivery?.enabled ??
        false,

      minimumOrderAmount:
        data.freeDelivery.minimumOrderAmount ??
        delivery.freeDelivery?.minimumOrderAmount ??
        0,
    };
  }

  if (data.sortOrder !== undefined) {
    delivery.sortOrder = data.sortOrder;
  }

  if (data.status !== undefined) {
    delivery.status = data.status;
  }

  // ============================================
  // OFFER LOGIC
  // ============================================

  if (data.isOffer !== undefined) {
    delivery.isOffer = data.isOffer;
  }

  if (delivery.isOffer === false) {
    // Remove offer label when offer is disabled.
    delivery.offerLabel = undefined;
  } else if (data.offerLabel !== undefined) {
    delivery.offerLabel = {
      en: data.offerLabel.en?.trim() ?? "",
      bn: data.offerLabel.bn?.trim() ?? "",
    };
  }

  await delivery.save();

  invalidateDeliveryCache(id);

  return toCacheSafe(delivery.toObject());
}

// ============================================
// DELETE DELIVERY
// ============================================

export async function deleteDelivery(id: string) {
  await connectDB();

  if (!Types.ObjectId.isValid(id)) {
    throw new Error("Invalid delivery ID");
  }

  const delivery = await Delivery.findById(id);

  if (!delivery) {
    throw new Error("Delivery not found");
  }

  await delivery.deleteOne();

  invalidateDeliveryCache(id);

  return {
    success: true,
    message: "Delivery deleted successfully",
  };
}
