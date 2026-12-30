
import { Suspense } from "react";
import { connection } from "next/server";
import Image from "next/image";
import Link from "next/link";
import { Search, ShoppingBag } from "lucide-react";

import { connectDB } from "@/lib/mongodb";
import { getProducts } from "@/services/product.service";

// ─── Types ─────────────────────────────────────────────

interface ProductsPageProps {
  searchParams: Promise<{
    search?: string;
    page?: string;
  }>;
}

interface ProductListItem {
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
  images: {
    url: string;
    publicId: string;
  }[];
  totalQuantity: number;
  status: "active" | "inactive";
  flashSale: boolean;
}

interface ProductPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

interface ProductsResult {
  products: ProductListItem[];
  pagination: ProductPagination;
}

// ─── Products Content ──────────────────────────────────

async function ProductsContent({
  searchParams,
}: ProductsPageProps) {
  // Enable request-time rendering first.
  await connection();

  // Connect MongoDB after connection().
  await connectDB();

  const params = await searchParams;

  const search = params.search?.trim() || "";

  const page = Math.max(
    1,
    Number(params.page) || 1
  );

  const result = (await getProducts({
    page,
    limit: 12,
    search,
    status: "active",
  })) as ProductsResult;

  const { products, pagination } = result;

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 md:px-6 lg:px-8">

      {/* Header */}

      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">
          Our Products
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Explore our latest products and collections.
        </p>
      </div>

      {/* Search */}

      <form
        action="/products"
        method="GET"
        className="mb-8 flex max-w-xl gap-2"
      >
        <div className="relative flex-1">

          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />

          <input
            type="search"
            name="search"
            defaultValue={search}
            placeholder="Search products..."
            className="h-11 w-full rounded-lg border bg-background pl-10 pr-4 text-sm outline-none focus:border-primary"
          />

        </div>

        <button
          type="submit"
          className="rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          Search
        </button>
      </form>

      {/* Product Count */}

      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {pagination.total} products found
        </p>
      </div>

      {/* Products */}

      {products.length === 0 ? (

        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed text-center">

          <ShoppingBag
            size={40}
            className="mb-3 text-muted-foreground"
          />

          <h2 className="text-lg font-semibold">
            No products found
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Try another search term.
          </p>

          <Link
            href="/products"
            className="mt-4 text-sm font-medium text-primary hover:underline"
          >
            View all products
          </Link>

        </div>

      ) : (

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">

          {products.map((product: ProductListItem) => {

            const image = product.images?.[0];

            const hasDiscount =
              product.discountPrice > 0 &&
              product.discountPrice < product.price;

            const displayPrice = hasDiscount
              ? product.discountPrice
              : product.price;

            return (
              <Link
                key={String(product._id)}
                href={`/products/${product.slug}`}
                className="group overflow-hidden rounded-xl border bg-card transition hover:-translate-y-1 hover:shadow-lg"
              >

                {/* Product Image */}

                <div className="relative aspect-square overflow-hidden bg-muted">

                  {image?.url ? (

                    <Image
                      src={image.url}
                      alt={product.name.en}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className="object-cover transition duration-300 group-hover:scale-105"
                    />

                  ) : (

                    <div className="flex h-full items-center justify-center">
                      <ShoppingBag
                        size={42}
                        className="text-muted-foreground"
                      />
                    </div>

                  )}

                  {/* Discount Badge */}

                  {hasDiscount && (
                    <span className="absolute left-2 top-2 rounded-md bg-red-600 px-2 py-1 text-xs font-semibold text-white">
                      Sale
                    </span>
                  )}

                  {/* Stock Badge */}

                  {product.totalQuantity <= 0 && (
                    <span className="absolute bottom-2 left-2 rounded-md bg-black/75 px-2 py-1 text-xs font-medium text-white">
                      Out of stock
                    </span>
                  )}

                </div>

                {/* Product Information */}

                <div className="p-3">

                  <h2 className="line-clamp-2 min-h-10 text-sm font-semibold">
                    {product.name.en}
                  </h2>

                  <div className="mt-3 flex flex-wrap items-center gap-2">

                    <span className="text-base font-bold text-primary">
                      ৳{displayPrice.toLocaleString("en-BD")}
                    </span>

                    {hasDiscount && (
                      <span className="text-xs text-muted-foreground line-through">
                        ৳{product.price.toLocaleString("en-BD")}
                      </span>
                    )}

                  </div>

                  <p className="mt-2 text-xs text-muted-foreground">
                    {product.totalQuantity > 0
                      ? `Stock: ${product.totalQuantity}`
                      : "Currently unavailable"}
                  </p>

                </div>

              </Link>
            );
          })}

        </div>

      )}

      {/* Pagination */}

      {pagination.totalPages > 1 && (

        <div className="mt-10 flex flex-wrap items-center justify-center gap-2">

          {/* Previous */}

          {pagination.hasPrevPage && (
            <Link
              href={`/products?${new URLSearchParams({
                ...(search ? { search } : {}),
                page: String(page - 1),
              }).toString()}`}
              className="rounded-lg border px-4 py-2 text-sm hover:bg-muted"
            >
              Previous
            </Link>
          )}

          {/* Page Numbers */}

          {Array.from(
            { length: pagination.totalPages },
            (_: unknown, index: number) => index + 1
          ).map((pageNumber: number) => (

            <Link
              key={pageNumber}
              href={`/products?${new URLSearchParams({
                ...(search ? { search } : {}),
                page: String(pageNumber),
              }).toString()}`}
              className={`rounded-lg border px-4 py-2 text-sm ${
                pageNumber === page
                  ? "border-primary bg-primary text-primary-foreground"
                  : "hover:bg-muted"
              }`}
            >
              {pageNumber}
            </Link>

          ))}

          {/* Next */}

          {pagination.hasNextPage && (
            <Link
              href={`/products?${new URLSearchParams({
                ...(search ? { search } : {}),
                page: String(page + 1),
              }).toString()}`}
              className="rounded-lg border px-4 py-2 text-sm hover:bg-muted"
            >
              Next
            </Link>
          )}

        </div>

      )}

    </main>
  );
}

// ─── Page Component ────────────────────────────────────

export default function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-80 max-w-7xl items-center justify-center px-4">
          <p className="text-sm text-muted-foreground">
            Loading products...
          </p>
        </div>
      }
    >
      <ProductsContent searchParams={searchParams} />
    </Suspense>
  );
}
