
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import {
  ArrowLeft,
  Package,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";

import DOMPurify from "isomorphic-dompurify";

import { connectDB } from "@/lib/mongodb";
import { getProductBySlugOrId } from "@/services/product.service";

// ─── Types ─────────────────────────────────────────────

interface ProductImage {
  url: string;
  publicId: string;
}

interface ProductColor {
  name: {
    en: string;
    bn: string;
  };
  quantity: number;
  images?: ProductImage[];
}

interface ProductDetails {
  _id: string;
  name: {
    en: string;
    bn: string;
  };
  slug: string;
  sku: string;

  price: number;
  discountPrice: number;
  wholesalePrice: number;
  currency: string;

  images: ProductImage[];
  colorFamily: ProductColor[];

  totalQuantity: number;

  productDetails?: {
    en?: string;
    bn?: string;
  };

  totalRatings: number;
  averageRating: number;

  specificationsOf?:
    | Map<string, string>
    | Record<string, string>;

  flashSale: boolean;
  status: "active" | "inactive";
}

interface ProductDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

// ─── Product Details Content ───────────────────────────

async function ProductDetailsContent({
  params,
}: ProductDetailsPageProps) {
  await connection();
  await connectDB();

  const { id } = await params;

  let product: ProductDetails | null = null;

  try {
    product = (await getProductBySlugOrId(
      id
    )) as ProductDetails | null;
  } catch (error) {
    console.error("PRODUCT FETCH ERROR:", error);
    notFound();
  }

  if (!product) {
    notFound();
  }

  // ─── Price Calculation ─────────────────────────────

  const hasDiscount =
    product.discountPrice > 0 &&
    product.discountPrice < product.price;

  const displayPrice = hasDiscount
    ? product.discountPrice
    : product.price;

  const discountPercentage = hasDiscount
    ? Math.round(
        ((product.price - product.discountPrice) /
          product.price) *
          100
      )
    : 0;

  // ─── Product Specifications ────────────────────────

  const specifications =
    product.specificationsOf instanceof Map
      ? Object.fromEntries(product.specificationsOf)
      : product.specificationsOf || {};

  // ─── Sanitize Rich Text ─────────────────────────────

  const safeDescription = DOMPurify.sanitize(
    product.productDetails?.en || ""
  );

  const safeBanglaDescription = DOMPurify.sanitize(
    product.productDetails?.bn || ""
  );

  // ─── Render ─────────────────────────────────────────

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 md:px-6 lg:px-8">

      {/* Back Button */}

      <Link
        href="/products"
        className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-primary"
      >
        <ArrowLeft size={17} />
        Back to Products
      </Link>

      {/* Product Main Section */}

      <div className="grid gap-10 lg:grid-cols-2">

        {/* Product Images */}

        <section>
          <div className="relative aspect-square overflow-hidden rounded-2xl border bg-muted">

            {product.images?.[0]?.url ? (
              <Image
                src={product.images[0].url}
                alt={product.name.en}
                fill
                priority
                unoptimized
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <ShoppingBag
                  size={64}
                  className="text-muted-foreground"
                />
              </div>
            )}

            {/* Discount Badge */}

            {hasDiscount && (
              <span className="absolute left-4 top-4 rounded-lg bg-red-600 px-3 py-2 text-sm font-bold text-white">
                {discountPercentage}% OFF
              </span>
            )}

            {/* Flash Sale Badge */}

            {product.flashSale && (
              <span className="absolute right-4 top-4 rounded-lg bg-orange-500 px-3 py-2 text-sm font-bold text-white">
                Flash Sale
              </span>
            )}
          </div>

          {/* Image Gallery */}

          {product.images && product.images.length > 1 && (
            <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">

              {product.images.map(
                (
                  image: ProductImage,
                  index: number
                ) => (
                  <div
                    key={image.publicId || index}
                    className="relative aspect-square overflow-hidden rounded-lg border bg-muted"
                  >
                    <Image
                      src={image.url}
                      alt={`${product.name.en} image ${index + 1}`}
                      fill
                      unoptimized
                      sizes="120px"
                      className="object-cover"
                    />
                  </div>
                )
              )}

            </div>
          )}
        </section>

        {/* Product Information */}

        <section>

          {/* SKU and Badges */}

          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-muted px-3 py-1 text-xs font-medium">
              SKU: {product.sku}
            </span>

            {product.flashSale && (
              <span className="rounded-md bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">
                Flash Sale
              </span>
            )}
          </div>

          {/* Product Name */}

          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            {product.name.en}
          </h1>

          <p className="mt-2 text-lg text-muted-foreground">
            {product.name.bn}
          </p>

          {/* Price */}

          <div className="mt-6 flex flex-wrap items-center gap-3">

            <span className="text-3xl font-bold text-primary">
              ৳{displayPrice.toLocaleString("en-BD")}
            </span>

            {hasDiscount && (
              <>
                <span className="text-lg text-muted-foreground line-through">
                  ৳{product.price.toLocaleString("en-BD")}
                </span>

                <span className="rounded-md bg-green-100 px-2 py-1 text-xs font-semibold text-green-700">
                  Save {discountPercentage}%
                </span>
              </>
            )}

          </div>

          {/* Stock Status */}

          <div className="mt-5">

            {product.totalQuantity > 0 ? (
              <span className="inline-flex items-center gap-2 text-sm font-medium text-green-600">
                <span className="h-2 w-2 rounded-full bg-green-500" />
                In Stock ({product.totalQuantity} available)
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 text-sm font-medium text-red-600">
                <span className="h-2 w-2 rounded-full bg-red-500" />
                Out of Stock
              </span>
            )}

          </div>

          {/* Color Variants */}

          {product.colorFamily?.length > 0 && (
            <div className="mt-7">

              <h2 className="mb-3 text-sm font-semibold">
                Available Colors
              </h2>

              <div className="flex flex-wrap gap-3">

                {product.colorFamily.map(
                  (
                    color: ProductColor,
                    index: number
                  ) => (
                    <div
                      key={`${color.name.en}-${index}`}
                      className="rounded-lg border px-4 py-3"
                    >
                      <p className="text-sm font-medium">
                        {color.name.en}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        {color.name.bn}
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        Stock: {color.quantity}
                      </p>
                    </div>
                  )
                )}

              </div>
            </div>
          )}

          {/* Wholesale Price */}

          {product.wholesalePrice > 0 && (
            <div className="mt-6 rounded-lg border bg-muted/30 p-4">

              <p className="text-sm text-muted-foreground">
                Wholesale Price
              </p>

              <p className="mt-1 text-xl font-bold">
                ৳{product.wholesalePrice.toLocaleString("en-BD")}
              </p>

            </div>
          )}

          {/* Shopping Features */}

          <div className="mt-7 grid gap-3 sm:grid-cols-2">

            <div className="flex items-center gap-3 rounded-lg border p-3">
              <Package className="text-primary" size={22} />

              <div>
                <p className="text-sm font-semibold">
                  Product Quality
                </p>

                <p className="text-xs text-muted-foreground">
                  Quality product
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-lg border p-3">
              <ShieldCheck className="text-primary" size={22} />

              <div>
                <p className="text-sm font-semibold">
                  Secure Shopping
                </p>

                <p className="text-xs text-muted-foreground">
                  Shop with confidence
                </p>
              </div>
            </div>

          </div>

          {/* Add to Cart */}

          <button
            type="button"
            disabled={product.totalQuantity <= 0}
            className="mt-8 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingBag size={19} />

            {product.totalQuantity > 0
              ? "Add to Cart"
              : "Out of Stock"}
          </button>

        </section>
      </div>

      {/* English Product Description */}

      {safeDescription && (
        <section className="mt-14 border-t pt-8">

          <h2 className="text-2xl font-bold">
            Product Description
          </h2>

          <div
            className="prose prose-sm mt-5 max-w-none text-foreground prose-headings:font-bold prose-a:text-blue-600 prose-img:rounded-lg prose-ul:list-disc prose-ol:list-decimal"
            dangerouslySetInnerHTML={{
              __html: safeDescription,
            }}
          />

        </section>
      )}

      {/* Bangla Product Description */}

      {safeBanglaDescription && (
        <section className="mt-10 border-t pt-8">

          <h2 className="text-2xl font-bold">
            পণ্যের বিবরণ
          </h2>

          <div
            lang="bn"
            className="prose prose-sm mt-5 max-w-none text-foreground prose-headings:font-bold prose-a:text-blue-600 prose-ul:list-disc prose-ol:list-decimal"
            dangerouslySetInnerHTML={{
              __html: safeBanglaDescription,
            }}
          />

        </section>
      )}

      {/* Product Specifications */}

      {Object.keys(specifications).length > 0 && (
        <section className="mt-12 border-t pt-8">

          <h2 className="text-2xl font-bold">
            Product Specifications
          </h2>

          <div className="mt-5 overflow-hidden rounded-xl border">

            {Object.entries(specifications).map(
              (
                [key, value]: [string, string],
                index: number
              ) => (
                <div
                  key={key || index}
                  className="grid grid-cols-2 border-b last:border-b-0"
                >
                  <div className="bg-muted/50 p-4 text-sm font-medium">
                    {key}
                  </div>

                  <div className="p-4 text-sm">
                    {String(value)}
                  </div>
                </div>
              )
            )}

          </div>
        </section>
      )}

    </main>
  );
}

// ─── Page Component ────────────────────────────────────

export default function ProductDetailsPage({
  params,
}: ProductDetailsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-80 max-w-7xl items-center justify-center px-4">
          <p className="text-sm text-muted-foreground">
            Loading product details...
          </p>
        </div>
      }
    >
      <ProductDetailsContent params={params} />
    </Suspense>
  );
}
