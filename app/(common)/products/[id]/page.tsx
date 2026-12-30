
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import sanitizeHtml, { type IOptions } from "sanitize-html";

import {
  ArrowLeft,
  Check,
  ShieldCheck,
  Truck,
  Package,
  ShoppingCart,
  Star,
  Tag,
} from "lucide-react";

import { connectDB } from "@/lib/mongodb";
import { getProductBySlugOrId } from "@/services/product.service";

// ============================================
// Types
// ============================================

interface LocalizedText {
  en: string;
  bn: string;
}

interface ProductImage {
  url: string;
  publicId?: string;
}

interface ColorFamily {
  name: LocalizedText;
  quantity: number;
  images?: ProductImage[];
}

interface ProductDetails {
  _id: string;
  name: LocalizedText;
  slug: string;
  sku: string;

  price: LocalizedText & {
    en: number;
    bn: number;
  };

  discountPrice?: {
    en: number;
    bn: number;
  };

  wholesalePrice?: {
    en: number;
    bn: number;
  };

  images: ProductImage[];
  colorFamily: ColorFamily[];
  totalQuantity: number;

  productDetails?: LocalizedText;

  totalRatings?: LocalizedText;
  averageRating?: number;

  specificationsOf?: Record<string, string>;

  flashSale?: {
    enabled: boolean;
    discountPercentage?: number;
    startDate?: string;
    endDate?: string;
  };

  status: "active" | "inactive";
}

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

// ============================================
// HTML Sanitization
// ============================================

const sanitizeOptions: IOptions = {
  allowedTags: [
    ...sanitizeHtml.defaults.allowedTags,
    "img",
    "h1",
    "h2",
    "h3",
    "span",
    "div",
    "table",
    "thead",
    "tbody",
    "tr",
    "th",
    "td",
    "u",
    "s",
    "sub",
    "sup",
  ],

  allowedAttributes: {
    ...sanitizeHtml.defaults.allowedAttributes,
    "*": ["class"],
    a: ["href", "name", "target", "rel"],
    img: ["src", "alt", "width", "height"],
    td: ["colspan", "rowspan"],
    th: ["colspan", "rowspan"],
  },

  allowedSchemes: ["http", "https", "mailto"],
  allowProtocolRelative: false,

  transformTags: {
    a: sanitizeHtml.simpleTransform("a", {
      target: "_blank",
      rel: "noopener noreferrer",
    }),
  },
};

// ============================================
// Helper Functions
// ============================================

function formatPrice(price: number | undefined): string {
  return new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 0,
  }).format(price ?? 0);
}

function getDiscountPercentage(
  price: number,
  discountPrice: number
): number {
  if (!price || !discountPrice || discountPrice >= price) {
    return 0;
  }

  return Math.round(
    ((price - discountPrice) / price) * 100
  );
}

// ============================================
// Loading UI
// ============================================

function ProductLoading() {
  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl animate-pulse px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 h-5 w-32 rounded bg-gray-200" />

        <div className="grid grid-cols-1 gap-10 rounded-2xl bg-white p-5 md:grid-cols-2 md:p-8">
          <div className="aspect-square rounded-xl bg-gray-200" />

          <div className="space-y-5">
            <div className="h-4 w-24 rounded bg-gray-200" />
            <div className="h-9 w-3/4 rounded bg-gray-200" />
            <div className="h-5 w-1/2 rounded bg-gray-200" />
            <div className="h-12 w-2/3 rounded bg-gray-200" />
            <div className="h-20 rounded bg-gray-200" />
            <div className="h-12 rounded-xl bg-gray-200" />
          </div>
        </div>

        <div className="mt-10 h-64 rounded-2xl bg-gray-200" />
      </div>
    </main>
  );
}

// ============================================
// Product Details Content
// ============================================

async function ProductDetailsContent({ params }: PageProps) {
  // Dynamic request-time work must be inside Suspense.
  await connection();

  const { id } = await params;

  await connectDB();

  let result: unknown;

  try {
    console.log("[PRODUCT] Fetching product:", id);

    result = await getProductBySlugOrId(id);

    console.log("[PRODUCT] Product query completed");
  } catch (error) {
    console.error("[PRODUCT] Database query failed:", error);
    throw error;
  }

  // Keep notFound outside try/catch.
  if (!result) {
    notFound();
  }

  const product = JSON.parse(
    JSON.stringify(result)
  ) as ProductDetails;

  if (product.status !== "active") {
    notFound();
  }

  // ============================================
  // Product Data
  // ============================================

  const productName = product.name?.en || "Product";

  const regularPrice = product.price?.en ?? 0;

  const discountedPrice =
    product.discountPrice?.en &&
    product.discountPrice.en > 0
      ? product.discountPrice.en
      : regularPrice;

  const hasDiscount = discountedPrice < regularPrice;

  const discountPercentage = hasDiscount
    ? getDiscountPercentage(
        regularPrice,
        discountedPrice
      )
    : 0;

  const mainImage = product.images?.[0]?.url;

  const isInStock = product.totalQuantity > 0;

  const specifications =
    product.specificationsOf &&
    typeof product.specificationsOf === "object"
      ? product.specificationsOf
      : {};

  const englishDetails = sanitizeHtml(
    product.productDetails?.en || "",
    sanitizeOptions
  );

  const banglaDetails = sanitizeHtml(
    product.productDetails?.bn || "",
    sanitizeOptions
  );

  const colorFamilies = product.colorFamily || [];

  // ============================================
  // Product UI
  // ============================================

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* Breadcrumb */}
        <div className="mb-6">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-orange-600"
          >
            <ArrowLeft size={17} />
            Back to Products
          </Link>
        </div>

        {/* Main Product Section */}
        <div className="grid grid-cols-1 gap-10 rounded-2xl bg-white p-5 shadow-sm md:grid-cols-2 md:p-8">

          {/* Product Images */}
          <div>
            <div className="relative aspect-square overflow-hidden rounded-xl bg-gray-100">

              {mainImage ? (
                <Image
                  src={mainImage}
                  alt={productName}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-contain p-5"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-gray-400">
                  <Package size={60} />
                </div>
              )}

              {hasDiscount && (
                <div className="absolute left-4 top-4 rounded-lg bg-red-500 px-3 py-1.5 text-sm font-bold text-white">
                  -{discountPercentage}% OFF
                </div>
              )}

              {product.flashSale?.enabled && (
                <div className="absolute right-4 top-4 flex items-center gap-1 rounded-lg bg-orange-500 px-3 py-1.5 text-sm font-semibold text-white">
                  <Tag size={14} />
                  Flash Sale
                </div>
              )}
            </div>

            {/* Image Gallery */}
            {product.images?.length > 1 && (
              <div className="mt-4 grid grid-cols-5 gap-3">
                {product.images.map((image, index) => (
                  <div
                    key={image.publicId || image.url || index}
                    className="relative aspect-square overflow-hidden rounded-lg border bg-gray-50"
                  >
                    <Image
                      src={image.url}
                      alt={`${productName} image ${index + 1}`}
                      fill
                      sizes="100px"
                      className="object-contain p-2"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Product Information */}
          <div className="flex flex-col">

            {/* SKU */}
            <p className="mb-2 text-sm font-medium uppercase tracking-wider text-gray-400">
              SKU: {product.sku}
            </p>

            {/* Product Name */}
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              {productName}
            </h1>

            {/* Bangla Name */}
            {product.name?.bn && (
              <p className="mt-2 text-lg text-gray-500">
                {product.name.bn}
              </p>
            )}

            {/* Rating */}
            <div className="mt-4 flex items-center gap-2">
              <div className="flex items-center gap-1 text-yellow-500">
                <Star size={17} fill="currentColor" />

                <span className="font-semibold text-gray-800">
                  {product.averageRating?.toFixed(1) || "0.0"}
                </span>
              </div>

              <span className="text-sm text-gray-500">
                ({product.totalRatings?.en || "0"} Reviews)
              </span>
            </div>

            {/* Pricing */}
            <div className="mt-6 border-y border-gray-100 py-5">
              <div className="flex flex-wrap items-center gap-3">

                <span className="text-3xl font-bold text-orange-600">
                  ৳{formatPrice(discountedPrice)}
                </span>

                {hasDiscount && (
                  <>
                    <span className="text-lg text-gray-400 line-through">
                      ৳{formatPrice(regularPrice)}
                    </span>

                    <span className="rounded-md bg-red-50 px-2 py-1 text-sm font-semibold text-red-600">
                      Save {discountPercentage}%
                    </span>
                  </>
                )}
              </div>

              {/* Wholesale Price */}
              {product.wholesalePrice?.en &&
                product.wholesalePrice.en > 0 && (
                  <div className="mt-3 text-sm text-gray-600">
                    Wholesale Price:

                    <span className="ml-2 font-semibold text-gray-900">
                      ৳{formatPrice(product.wholesalePrice.en)}
                    </span>
                  </div>
                )}
            </div>

            {/* Stock Status */}
            <div className="mt-5">
              {isInStock ? (
                <div className="flex items-center gap-2 text-sm font-semibold text-green-600">
                  <Check size={18} />

                  In Stock ({product.totalQuantity} available)
                </div>
              ) : (
                <div className="text-sm font-semibold text-red-600">
                  Out of Stock
                </div>
              )}
            </div>

            {/* Available Colors */}
            {colorFamilies.length > 0 && (
              <div className="mt-6">
                <h3 className="mb-3 font-semibold text-gray-900">
                  Available Colors
                </h3>

                <div className="flex flex-wrap gap-3">
                  {colorFamilies.map((color, index) => (
                    <div
                      key={`${color.name?.en}-${index}`}
                      className="rounded-lg border border-gray-200 px-4 py-2"
                    >
                      <p className="text-sm font-medium text-gray-800">
                        {color.name?.en}
                      </p>

                      <p className="text-xs text-gray-500">
                        {color.name?.bn}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Stock: {color.quantity}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Add to Cart */}
            <div className="mt-8">
              <button
                type="button"
                disabled={!isInStock}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-4 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-gray-300"
              >
                <ShoppingCart size={20} />

                {isInStock ? "Add to Cart" : "Out of Stock"}
              </button>

              <p className="mt-2 text-center text-xs text-gray-400">
                Add to Cart functionality needs to be connected to your cart system.
              </p>
            </div>

            {/* Benefits */}
            <div className="mt-8 grid grid-cols-2 gap-4 border-t border-gray-100 pt-6">

              <div className="flex items-center gap-3">
                <Truck
                  className="shrink-0 text-orange-500"
                  size={24}
                />

                <div>
                  <p className="text-sm font-semibold text-gray-800">
                    Fast Delivery
                  </p>

                  <p className="text-xs text-gray-500">
                    Nationwide delivery
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <ShieldCheck
                  className="shrink-0 text-orange-500"
                  size={24}
                />

                <div>
                  <p className="text-sm font-semibold text-gray-800">
                    Secure Shopping
                  </p>

                  <p className="text-xs text-gray-500">
                    Safe and secure
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Product Description */}
        <section className="mt-10 rounded-2xl bg-white p-5 shadow-sm md:p-8">
          <h2 className="mb-6 text-xl font-bold text-gray-900">
            Product Description
          </h2>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">

            {/* English Description */}
            <div>
              <h3 className="mb-4 border-b pb-3 font-semibold text-gray-800">
                English Description
              </h3>

              {englishDetails ? (
                <div
                  className="prose max-w-none text-gray-600"
                  dangerouslySetInnerHTML={{
                    __html: englishDetails,
                  }}
                />
              ) : (
                <p className="text-sm text-gray-400">
                  No English description available.
                </p>
              )}
            </div>

            {/* Bangla Description */}
            <div>
              <h3 className="mb-4 border-b pb-3 font-semibold text-gray-800">
                বাংলা বিবরণ
              </h3>

              {banglaDetails ? (
                <div
                  className="prose max-w-none text-gray-600"
                  dangerouslySetInnerHTML={{
                    __html: banglaDetails,
                  }}
                />
              ) : (
                <p className="text-sm text-gray-400">
                  বাংলা বিবরণ পাওয়া যায়নি।
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Product Specifications */}
        {Object.keys(specifications).length > 0 && (
          <section className="mt-10 rounded-2xl bg-white p-5 shadow-sm md:p-8">
            <h2 className="mb-6 text-xl font-bold text-gray-900">
              Product Specifications
            </h2>

            <div className="overflow-hidden rounded-xl border border-gray-100">
              {Object.entries(specifications).map(
                ([key, value], index) => (
                  <div
                    key={key}
                    className={`grid grid-cols-2 gap-4 px-4 py-4 text-sm ${
                      index % 2 === 0
                        ? "bg-gray-50"
                        : "bg-white"
                    }`}
                  >
                    <span className="font-semibold text-gray-700">
                      {key}
                    </span>

                    <span className="text-gray-600">
                      {String(value)}
                    </span>
                  </div>
                )
              )}
            </div>
          </section>
        )}

        {/* Continue Shopping */}
        <div className="mt-8 text-center">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 font-semibold text-orange-600 hover:text-orange-700"
          >
            <ArrowLeft size={17} />
            Continue Shopping
          </Link>
        </div>
      </div>
    </main>
  );
}

// ============================================
// Main Page
// ============================================

export default function ProductDetailsPage({
  params,
}: PageProps) {
  return (
    <Suspense fallback={<ProductLoading />}>
      <ProductDetailsContent params={params} />
    </Suspense>
  );
}
