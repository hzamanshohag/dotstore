
import "server-only";

import { Suspense, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";

import { requireRole } from "@/lib/auth-guard";
import { connectDB } from "@/lib/mongodb";
import { getProducts } from "@/services/product.service";

import {
  Plus,
  Search,
  Package,
  Layers,
  AlertTriangle,
  Eye,
  Pencil,
  ImageIcon,
} from "lucide-react";

// ─── Types ──────────────────────────────────────────────

interface ProductsPageProps {
  searchParams: Promise<{
    search?: string;
    page?: string;
    status?: string;
  }>;
}

// ─── Helpers ─────────────────────────────────────────────

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(price || 0);
}

// ─── Main Products Page ──────────────────────────────────

export default function ProductsPage(props: ProductsPageProps) {
  return (
    <Suspense fallback={<ProductsPageLoading />}>
      <ProductsPageContent {...props} />
    </Suspense>
  );
}

// ─── Async Server Component ──────────────────────────────

async function ProductsPageContent({
  searchParams,
}: ProductsPageProps) {
  // Wait for an incoming request instead of prerendering.
  await connection();

  // Admin authentication
  await requireRole("admin");

  // Database connection
  await connectDB();

  // Search parameters
  const params = await searchParams;

  const search = params.search || "";

  const page = Math.max(1, Number(params.page) || 1);

  const status =
    params.status === "active" || params.status === "inactive"
      ? params.status
      : undefined;

  // ─── Get Products ─────────────────────────────────────

  const result = await getProducts({
    page,
    limit: 10,
    search,
    status,
  });

  const products = result.products;
  const pagination = result.pagination;

  // ─── Dashboard Statistics ─────────────────────────────

  const allProductsResult = await getProducts({
    page: 1,
    limit: 1,
  });

  const totalProducts = allProductsResult.pagination.total;

  const activeResult = await getProducts({
    page: 1,
    limit: 1,
    status: "active",
  });

  const inactiveResult = await getProducts({
    page: 1,
    limit: 1,
    status: "inactive",
  });

  const lowStock = products.filter(
    (product) =>
      product.totalQuantity > 0 &&
      product.totalQuantity <= 5
  ).length;

  // ─── Render ────────────────────────────────────────────

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8">

      {/* ─── Header ──────────────────────────────────── */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Products
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage your store products, inventory and pricing.
          </p>
        </div>

        <Link
          href="/admin/products/create"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
        >
          <Plus size={18} />
          Add Product
        </Link>
      </div>

      {/* ─── Statistics ──────────────────────────────── */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Products"
          value={totalProducts}
          icon={<Package size={20} />}
        />

        <StatCard
          title="Active Products"
          value={activeResult.pagination.total}
          icon={<Layers size={20} />}
        />

        <StatCard
          title="Inactive Products"
          value={inactiveResult.pagination.total}
          icon={<Package size={20} />}
        />

        <StatCard
          title="Low Stock (Current Page)"
          value={lowStock}
          icon={<AlertTriangle size={20} />}
        />

      </div>

      {/* ─── Search and Filters ──────────────────────── */}

      <div className="rounded-xl border bg-card p-4">

        <form
          method="GET"
          className="flex flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />

            <input
              type="text"
              name="search"
              defaultValue={search}
              placeholder="Search by product name or SKU..."
              className="h-10 w-full rounded-lg border bg-background pl-10 pr-3 text-sm outline-none focus:border-primary"
            />
          </div>

          <select
            name="status"
            defaultValue={status || "all"}
            className="h-10 rounded-lg border bg-background px-3 text-sm outline-none focus:border-primary"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border px-5 text-sm font-medium transition hover:bg-muted"
          >
            <Search size={16} />
            Search
          </button>
        </form>

      </div>

      {/* ─── Products Table ──────────────────────────── */}

      <div className="overflow-hidden rounded-xl border bg-card">

        <div className="flex items-center justify-between border-b px-5 py-4">
          <div>
            <h2 className="font-semibold">
              All Products
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              Showing {products.length} of {pagination.total} products
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">

          <table className="w-full min-w-[850px] text-left text-sm">

            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-5 py-4 font-semibold">Product</th>
                <th className="px-5 py-4 font-semibold">SKU</th>
                <th className="px-5 py-4 font-semibold">Price</th>
                <th className="px-5 py-4 font-semibold">Stock</th>
                <th className="px-5 py-4 font-semibold">Category</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 text-right font-semibold">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y">

              {products.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-16 text-center"
                  >
                    <Package
                      size={35}
                      className="mx-auto mb-3 text-muted-foreground"
                    />

                    <p className="font-medium">
                      No products found
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Try another search or add a new product.
                    </p>
                  </td>
                </tr>
              ) : (
                products.map((product) => {
                  const category = product.category as unknown as {
                    name?: {
                      en?: string;
                      bn?: string;
                    };
                  } | null;

                  const image = product.images?.[0]?.url;

                  return (
                    <tr
                      key={String(product._id)}
                      className="transition hover:bg-muted/30"
                    >

                      {/* Product */}

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">

                          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">

                            {image ? (
                              <Image
                                src={image}
                                alt={product.name.en}
                                fill
                                sizes="48px"
                                unoptimized
                                className="object-cover"
                              />
                            ) : (
                              <ImageIcon
                                size={20}
                                className="text-muted-foreground"
                              />
                            )}

                          </div>

                          <div className="min-w-0">
                            <p className="max-w-[220px] truncate font-semibold">
                              {product.name.en}
                            </p>

                            <p className="mt-1 max-w-[220px] truncate text-xs text-muted-foreground">
                              {product.name.bn}
                            </p>
                          </div>

                        </div>
                      </td>

                      {/* SKU */}

                      <td className="px-5 py-4">
                        <span className="rounded-md bg-muted px-2 py-1 font-mono text-xs">
                          {product.sku}
                        </span>
                      </td>

                      {/* Price */}

                      <td className="px-5 py-4">
                        <div className="font-semibold">
                          {formatPrice(
                            product.discountPrice || product.price
                          )}
                        </div>

                        {product.discountPrice > 0 &&
                          product.discountPrice < product.price && (
                            <p className="mt-1 text-xs text-muted-foreground line-through">
                              {formatPrice(product.price)}
                            </p>
                          )}
                      </td>

                      {/* Stock */}

                      <td className="px-5 py-4">
                        <span
                          className={
                            product.totalQuantity === 0
                              ? "font-semibold text-red-600"
                              : product.totalQuantity <= 5
                                ? "font-semibold text-orange-600"
                                : "font-medium text-green-600"
                          }
                        >
                          {product.totalQuantity === 0
                            ? "Out of stock"
                            : product.totalQuantity}
                        </span>
                      </td>

                      {/* Category */}

                      <td className="px-5 py-4">
                        <span className="text-muted-foreground">
                          {category?.name?.en || "Uncategorized"}
                        </span>
                      </td>

                      {/* Status */}

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                            product.status === "active"
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {product.status}
                        </span>
                      </td>

                      {/* Actions */}

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">

                          <Link
                            href={`/products/${product.slug}`}
                            target="_blank"
                            title="View product"
                            className="rounded-lg border p-2 transition hover:bg-muted"
                          >
                            <Eye size={16} />
                          </Link>

                          <Link
                            href={`/admin/products/${product._id}/edit`}
                            title="Edit product"
                            className="rounded-lg border p-2 transition hover:bg-muted"
                          >
                            <Pencil size={16} />
                          </Link>

                        </div>
                      </td>

                    </tr>
                  );
                })
              )}

            </tbody>
          </table>

        </div>

        {/* ─── Pagination ───────────────────────────── */}

        <div className="flex flex-col gap-3 border-t px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

          <p className="text-xs text-muted-foreground">
            Page {pagination.page} of{" "}
            {Math.max(1, pagination.totalPages)}
          </p>

          <div className="flex items-center gap-2">

            <PaginationLink
              page={page - 1}
              search={search}
              status={status}
              disabled={!pagination.hasPrevPage}
              label="Previous"
            />

            <PaginationLink
              page={page + 1}
              search={search}
              status={status}
              disabled={!pagination.hasNextPage}
              label="Next"
            />

          </div>
        </div>

      </div>

    </div>
  );
}

// ─── Loading Component ───────────────────────────────────

function ProductsPageLoading() {
  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8 animate-pulse">

      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-7 w-40 rounded bg-muted" />
          <div className="h-4 w-72 rounded bg-muted" />
        </div>

        <div className="h-10 w-32 rounded-lg bg-muted" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-28 rounded-xl border bg-muted/40"
          />
        ))}
      </div>

      <div className="h-16 rounded-xl border bg-muted/40" />

      <div className="h-96 rounded-xl border bg-muted/40" />

    </div>
  );
}

// ─── Statistics Card ─────────────────────────────────────

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-xl border bg-card p-5">

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {title}
        </p>

        <div className="rounded-lg bg-muted p-2">
          {icon}
        </div>
      </div>

      <p className="mt-3 text-2xl font-bold tabular-nums">
        {value.toLocaleString()}
      </p>

    </div>
  );
}

// ─── Pagination Link ─────────────────────────────────────

function PaginationLink({
  page,
  search,
  status,
  disabled,
  label,
}: {
  page: number;
  search: string;
  status?: string;
  disabled: boolean;
  label: string;
}) {
  const query = new URLSearchParams();

  query.set("page", String(page));

  if (search) query.set("search", search);
  if (status) query.set("status", status);

  return (
    <Link
      href={`/admin/products?${query.toString()}`}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : undefined}
      className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
        disabled
          ? "pointer-events-none opacity-40"
          : "hover:bg-muted"
      }`}
    >
      {label}
    </Link>
  );
}
