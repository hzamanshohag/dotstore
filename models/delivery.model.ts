
import mongoose, {
  Schema,
  model,
  models,
  type Document,
} from "mongoose";

// ============================================
// TYPES
// ============================================

export interface ILocalizedText {
  en: string;
  bn: string;
}

export interface IFreeDelivery {
  enabled: boolean;
  minimumOrderAmount: number;
}

export interface IDelivery extends Document {
  name: ILocalizedText;

  shippingCharge: number;

  freeDelivery: IFreeDelivery;

  isOffer: boolean;

  offerLabel?: ILocalizedText;

  sortOrder: number;

  status: "active" | "inactive";

  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// LOCALIZED TEXT SCHEMA
// ============================================

const localizedTextSchema = new Schema<ILocalizedText>(
  {
    en: {
      type: String,
      required: true,
      trim: true,
    },

    bn: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    _id: false,
  }
);

// ============================================
// FREE DELIVERY SCHEMA
// ============================================

const freeDeliverySchema = new Schema<IFreeDelivery>(
  {
    enabled: {
      type: Boolean,
      default: false,
    },

    minimumOrderAmount: {
      type: Number,
      min: 0,
      default: 0,
    },
  },
  {
    _id: false,
  }
);

// ============================================
// OFFER LABEL SCHEMA
// IMPORTANT:
// No required: true here.
// ============================================

const offerLabelSchema = new Schema<ILocalizedText>(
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
  }
);

// ============================================
// DELIVERY SCHEMA
// ============================================

const deliverySchema = new Schema<IDelivery>(
  {
    // DELIVERY NAME
    name: {
      type: localizedTextSchema,
      required: true,
    },

    // SHIPPING CHARGE
    shippingCharge: {
      type: Number,
      required: true,
      min: 0,
    },

    // FREE DELIVERY
    freeDelivery: {
      type: freeDeliverySchema,
      default: () => ({
        enabled: false,
        minimumOrderAmount: 0,
      }),
    },

    // OFFER ENABLE / DISABLE
    isOffer: {
      type: Boolean,
      default: false,
    },

    // OPTIONAL OFFER LABEL
    offerLabel: {
      type: offerLabelSchema,
      default: undefined,
    },

    // SORT ORDER
    sortOrder: {
      type: Number,
      default: 0,
      min: 0,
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
  }
);

// ============================================
// CONDITIONAL OFFER VALIDATION
// ============================================

deliverySchema.pre("validate", function () {
  if (this.isOffer === true) {
    if (!this.offerLabel?.en?.trim()) {
      this.invalidate(
        "offerLabel.en",
        "English offer label is required when offer is enabled"
      );
    }

    if (!this.offerLabel?.bn?.trim()) {
      this.invalidate(
        "offerLabel.bn",
        "Bangla offer label is required when offer is enabled"
      );
    }
  } else {
    // Remove offerLabel when offer is disabled.
    this.offerLabel = undefined;
  }
});

// ============================================
// INDEXES
// ============================================

deliverySchema.index({
  status: 1,
  sortOrder: 1,
});

deliverySchema.index({
  isOffer: 1,
  status: 1,
});

// ============================================
// MODEL EXPORT
// ============================================

const Delivery =
  models.Delivery ||
  model<IDelivery>("Delivery", deliverySchema);

export default Delivery;
