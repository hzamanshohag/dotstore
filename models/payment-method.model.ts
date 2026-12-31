import { Schema, model, models, type Document } from "mongoose";

// ============================================
// TYPES
// ============================================

export interface ILocalizedText {
  en: string;
  bn: string;
}

export interface IPaymentMethod extends Document {
  name: ILocalizedText;

  instruction: ILocalizedText;

  phone: string;

  sortOrder: number;

  discountPercentage: number;

  status: "active" | "inactive";

  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// LOCALIZED TEXT SCHEMA
// ============================================

const localizedTextSchema = new Schema(
  {
    en: {
      type: String,
      trim: true,
      default: "",
    },

    bn: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    _id: false,
  },
);

// ============================================
// PAYMENT METHOD SCHEMA
// ============================================

const paymentMethodSchema = new Schema<IPaymentMethod>(
  {
    // PAYMENT METHOD NAME
    name: {
      type: localizedTextSchema,
      required: true,
    },

    // PAYMENT INSTRUCTION
    // Rich text editor HTML content
    instruction: {
      type: localizedTextSchema,
      default: () => ({
        en: "",
        bn: "",
      }),
    },

    // PAYMENT PHONE NUMBER
    phone: {
      type: String,
      trim: true,
      default: "",
    },

    // SORT ORDER
    sortOrder: {
      type: Number,
      min: 0,
      default: 0,
    },

    // PAYMENT DISCOUNT PERCENTAGE
    discountPercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },

    // STATUS
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  {
    timestamps: true,
  },
);

// ============================================
// INDEXES
// ============================================

paymentMethodSchema.index({
  status: 1,
  sortOrder: 1,
});

// ============================================
// MODEL EXPORT
// ============================================

const PaymentMethod =
  models.PaymentMethod ||
  model<IPaymentMethod>("PaymentMethod", paymentMethodSchema);

export default PaymentMethod;
