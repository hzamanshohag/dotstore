
import mongoose, { Schema, model, models, Document, Types } from "mongoose";

// ─── Types ─────────────────────────────────────────────

export interface ILocalizedText {
  en: string;
  bn: string;
}

export interface IProductImage {
  url: string;
  publicId: string;
}

export interface IColorFamily {
  name: ILocalizedText;
  quantity: number;
  images: IProductImage[];
}

export interface ICategoryPath {
  categoryId: Types.ObjectId;
  name: ILocalizedText;
  slug: ILocalizedText;
}

export interface IProduct extends Document {
  name: ILocalizedText;
  slug: string;
  sku: string;

  price: number;
  discountPrice: number;
  wholesalePrice: number;
  currency: string;

  images: IProductImage[];

  colorFamily: IColorFamily[];
  totalQuantity: number;

  productDetails: {
    en: string;
    bn: string;
  };

  totalRatings: number;
  averageRating: number;

  specificationsOf: Map<string, string>;

  flashSale: boolean;

  category: Types.ObjectId;
  categoryPath: ICategoryPath[];

  status: "active" | "inactive";

  createdAt: Date;
  updatedAt: Date;
}

// ─── Localized Text Schema ─────────────────────────────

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
  { _id: false }
);

// ─── Product Image Schema ──────────────────────────────

const productImageSchema = new Schema<IProductImage>(
  {
    url: {
      type: String,
      required: true,
      trim: true,
    },
    publicId: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false }
);

// ─── Color Family Schema ───────────────────────────────

const colorFamilySchema = new Schema<IColorFamily>(
  {
    name: {
      type: localizedTextSchema,
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    images: {
      type: [productImageSchema],
      default: [],
    },
  },
  { _id: false }
);

// ─── Category Path Schema ──────────────────────────────

const categoryPathSchema = new Schema<ICategoryPath>(
  {
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    name: {
      type: localizedTextSchema,
      required: true,
    },

    slug: {
      type: localizedTextSchema,
      required: true,
    },
  },
  { _id: false }
);

// ─── Product Schema ────────────────────────────────────

const productSchema = new Schema<IProduct>(
  {
    // Product name
    name: {
      type: localizedTextSchema,
      required: true,
    },

    // URL slug
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    // Product SKU
    sku: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },

    // Product prices
    price: {
      type: Number,
      required: true,
      min: 0,
    },

    discountPrice: {
      type: Number,
      default: 0,
      min: 0,
    },

    wholesalePrice: {
      type: Number,
      default: 0,
      min: 0,
    },

    currency: {
      type: String,
      default: "BDT",
      uppercase: true,
      trim: true,
    },

    // Main product images
    images: {
      type: [productImageSchema],
      default: [],
    },

    // Product color variants
    colorFamily: {
      type: [colorFamilySchema],
      default: [],
    },

    // Total stock quantity
    totalQuantity: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Rich text product details (HTML or editor JSON serialized as string)
    productDetails: {
      en: {
        type: String,
        default: "",
      },
      bn: {
        type: String,
        default: "",
      },
    },

    // Ratings
    totalRatings: {
      type: Number,
      default: 0,
      min: 0,
    },

    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    // Dynamic product specifications
    // Example: { Brand: "No Brand", Warranty: "1 Year" }
    specificationsOf: {
      type: Map,
      of: String,
      default: {},
    },

    // Flash sale
    flashSale: {
      type: Boolean,
      default: false,
    },

    // Selected leaf category
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      index: true,
    },

    // Full category hierarchy snapshot (root → leaf)
    categoryPath: {
      type: [categoryPathSchema],
      default: [],
    },

    // Product status
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// ─── Indexes ───────────────────────────────────────────

// Product listing and filtering
productSchema.index({ status: 1, createdAt: -1 });

// Category-based product listing
productSchema.index({ category: 1, status: 1 });

// Nested category slug search
productSchema.index({ "categoryPath.slug.en": 1 });
productSchema.index({ "categoryPath.slug.bn": 1 });

// Product search
productSchema.index({
  "name.en": "text",
  "name.bn": "text",
  sku: "text",
});

// Flash sale products
productSchema.index({ flashSale: 1, status: 1 });

// ─── Stock Calculation ─────────────────────────────────

productSchema.pre("validate", function () {
  if (this.colorFamily && this.colorFamily.length > 0) {
    this.totalQuantity = this.colorFamily.reduce(
      (total, color) => total + (color.quantity || 0),
      0
    );
  }
});

// ─── Model Export ──────────────────────────────────────

const Product =
  models.Product || model<IProduct>("Product", productSchema);

export default Product;
