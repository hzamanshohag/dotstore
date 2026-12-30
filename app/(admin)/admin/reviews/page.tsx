"use client";

import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  MessageSquare,
  Package,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useState, type FormEvent } from "react";
import { toast } from "sonner";

interface LocalizedText {
  en: string;
  bn: string;
}

interface Product {
  _id: string;
  name: LocalizedText;
  slug: string;
  sku: string;
  images?: { url: string; publicId?: string }[];
}

interface Review {
  _id: string;
  product: string;
  name: string;
  text: string;
  rating: number;
  createdAt: string;
  updatedAt: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface ReviewForm {
  name: string;
  text: string;
  rating: number;
}

const initialForm: ReviewForm = {
  name: "",
  text: "",
  rating: 5,
};

export default function AdminReviewsPage() {
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [searching, setSearching] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [reviews, setReviews] = useState<Review[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [form, setForm] = useState<ReviewForm>(initialForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Search products by name, slug, SKU or ID.
  const handleProductSearch = async (e: FormEvent) => {
    e.preventDefault();

    const keyword = search.trim();

    if (!keyword) {
      toast.error("Enter a product name, slug, SKU or ID.");
      return;
    }

    try {
      setSearching(true);
      setProducts([]);

      const res = await fetch(
        `/api/reviews/products?search=${encodeURIComponent(keyword)}`,
        { cache: "no-store" },
      );

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to search products.");
      }

      setProducts(result.data || []);

      if (!result.data?.length) {
        toast.info("No products found.");
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setSearching(false);
    }
  };

  // Load reviews for selected product.
  const fetchReviews = useCallback(async (product: Product, page = 1) => {
    try {
      setLoading(true);

      const params = new URLSearchParams({
        product: product._id,
        page: String(page),
        limit: "10",
      });

      const res = await fetch(`/api/reviews?${params.toString()}`, {
        cache: "no-store",
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to load reviews.");
      }

      setReviews(result.data || []);
      setPagination(
        result.pagination || {
          page: 1,
          limit: 10,
          total: 0,
          totalPages: 1,
        },
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load reviews.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const selectProduct = (product: Product) => {
    setSelectedProduct(product);
    setProducts([]);
    setSearch(product.name.en);
    setPagination({
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 1,
    });
    setReviews([]);

    // Directly fetch reviews after selecting product
    fetchReviews(product, 1);
  };

  const openAddForm = () => {
    setEditingReview(null);
    setForm(initialForm);
    setShowForm(true);
  };

  const openEditForm = (review: Review) => {
    setEditingReview(review);
    setForm({
      name: review.name,
      text: review.text,
      rating: review.rating,
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingReview(null);
    setForm(initialForm);
  };

  // Create or update review.
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!selectedProduct) {
      toast.error("Please select a product first.");
      return;
    }

    if (form.name.trim().length < 2) {
      toast.error("Reviewer name must be at least 2 characters.");
      return;
    }

    if (form.text.trim().length < 5) {
      toast.error("Review must be at least 5 characters.");
      return;
    }

    try {
      setSaving(true);

      const isEditing = Boolean(editingReview);

      const url = isEditing
        ? `/api/reviews/${editingReview!._id}`
        : "/api/reviews";

      const body = isEditing
        ? {
            name: form.name.trim(),
            text: form.text.trim(),
            rating: form.rating,
          }
        : {
            productIdentifier: selectedProduct._id,
            name: form.name.trim(),
            text: form.text.trim(),
            rating: form.rating,
          };

      const res = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to save review.");
      }

      toast.success(
        isEditing
          ? "Review updated successfully."
          : "Review created successfully.",
      );

      closeForm();
      await fetchReviews(selectedProduct, pagination.page);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete review.
  const handleDelete = async (reviewId: string) => {
    if (!selectedProduct) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this review?",
    );

    if (!confirmed) return;

    try {
      setDeletingId(reviewId);

      const res = await fetch(`/api/reviews/${reviewId}`, {
        method: "DELETE",
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to delete review.");
      }

      toast.success("Review deleted successfully.");

      const nextPage =
        reviews.length === 1 && pagination.page > 1
          ? pagination.page - 1
          : pagination.page;

      await fetchReviews(selectedProduct, nextPage);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete review.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  const changePage = (page: number) => {
    if (!selectedProduct || page < 1 || page > pagination.totalPages) {
      return;
    }

    fetchReviews(selectedProduct, page);
  };

  const renderStars = (rating: number, interactive = false) => (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={!interactive}
          onClick={() =>
            interactive && setForm((prev) => ({ ...prev, rating: star }))
          }
          className={interactive ? "cursor-pointer" : "cursor-default"}
          aria-label={`Rate ${star} stars`}
        >
          <Star
            size={interactive ? 25 : 16}
            className={
              star <= rating ? "fill-amber-400 text-amber-400" : "text-gray-300"
            }
          />
        </button>
      ))}
    </div>
  );

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Page header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Product Reviews</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage customer reviews and product ratings.
          </p>
        </div>

        {selectedProduct && (
          <button
            onClick={openAddForm}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Review
          </button>
        )}
      </div>

      {/* Product search */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold text-gray-800">
          Find Product
        </h2>

        <form
          onSubmit={handleProductSearch}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by product name, slug, SKU or ID..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <button
            type="submit"
            disabled={searching}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-60"
          >
            {searching ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Search size={17} />
            )}
            Search
          </button>
        </form>

        {/* Search results */}
        {products.length > 0 && (
          <div className="mt-4 divide-y divide-gray-100 rounded-lg border border-gray-200">
            {products.map((product) => (
              <button
                key={product._id}
                type="button"
                onClick={() => selectProduct(product)}
                className="flex w-full items-center gap-3 p-3 text-left transition hover:bg-gray-50"
              >
                {product.images?.[0]?.url ? (
                  <img
                    src={product.images[0].url}
                    alt={product.name.en}
                    className="h-12 w-12 rounded-lg border border-gray-200 object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100 text-gray-400">
                    <Package size={22} />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-gray-800">
                    {product.name.en}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    SKU: {product.sku} · Slug: {product.slug}
                  </p>
                </div>

                <span className="text-xs font-medium text-blue-600">
                  Select
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Selected product */}
      {selectedProduct && (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-white text-blue-600">
              <Package size={22} />
            </div>
            <div>
              <p className="text-xs font-medium text-blue-600">
                Selected Product
              </p>
              <h2 className="font-semibold text-gray-900">
                {selectedProduct.name.en}
              </h2>
              <p className="text-xs text-gray-500">
                SKU: {selectedProduct.sku}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setSelectedProduct(null);
              setReviews([]);
              setSearch("");
              setProducts([]);
            }}
            className="inline-flex items-center gap-1 self-start text-sm text-gray-600 hover:text-red-600 sm:self-center"
          >
            <X size={16} />
            Clear selection
          </button>
        </div>
      )}

      {/* Reviews list */}
      {selectedProduct && (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-2 border-b border-gray-200 p-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-gray-900">Customer Reviews</h2>
              <p className="mt-1 text-xs text-gray-500">
                {pagination.total} total reviews
              </p>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-48 items-center justify-center">
              <Loader2 className="animate-spin text-blue-600" size={28} />
            </div>
          ) : reviews.length === 0 ? (
            <div className="flex min-h-52 flex-col items-center justify-center px-4 text-center">
              <MessageSquare size={35} className="mb-3 text-gray-300" />
              <h3 className="font-medium text-gray-800">No reviews found</h3>
              <p className="mt-1 text-sm text-gray-500">
                Add the first review for this product.
              </p>
              <button
                onClick={openAddForm}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                <Plus size={16} />
                Add Review
              </button>
            </div>
          ) : (
            <>
              <div className="divide-y divide-gray-100">
                {reviews.map((review) => (
                  <div
                    key={review._id}
                    className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="font-semibold text-gray-900">
                          {review.name}
                        </h3>
                        {renderStars(review.rating)}
                      </div>

                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                        {review.text}
                      </p>

                      <p className="mt-2 text-xs text-gray-400">
                        {new Date(review.createdAt).toLocaleDateString(
                          "en-GB",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          },
                        )}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditForm(review)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
                      >
                        <Pencil size={14} />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(review._id)}
                        disabled={deletingId === review._id}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
                      >
                        {deletingId === review._id ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Trash2 size={14} />
                        )}
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-200 px-4 py-3 sm:flex-row">
                <p className="text-xs text-gray-500">
                  Page {pagination.page} of {pagination.totalPages}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={pagination.page <= 1 || loading}
                    onClick={() => changePage(pagination.page - 1)}
                    className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={17} />
                  </button>

                  <button
                    type="button"
                    disabled={
                      pagination.page >= pagination.totalPages || loading
                    }
                    onClick={() => changePage(pagination.page + 1)}
                    className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Empty initial state */}
      {!selectedProduct && (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white px-4 text-center">
          <Package size={40} className="mb-3 text-gray-300" />
          <h3 className="font-semibold text-gray-800">
            Select a product to manage reviews
          </h3>
          <p className="mt-1 max-w-md text-sm text-gray-500">
            Search using a product name, slug, SKU or product ID to view and
            manage its reviews.
          </p>
        </div>
      )}

      {/* Add / Edit review modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
              <div>
                <h2 className="font-semibold text-gray-900">
                  {editingReview ? "Edit Review" : "Add New Review"}
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  {selectedProduct?.name.en}
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Reviewer Name
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={form.name}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      name: e.target.value,
                    }))
                  }
                  placeholder="Enter reviewer name"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Rating
                </label>
                {renderStars(form.rating, true)}
                <p className="mt-1 text-xs text-gray-500">
                  {form.rating} out of 5 stars
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Review Text
                </label>
                <textarea
                  required
                  minLength={5}
                  maxLength={2000}
                  rows={5}
                  value={form.text}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      text: e.target.value,
                    }))
                  }
                  placeholder="Write the product review..."
                  className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                <p className="mt-1 text-right text-xs text-gray-400">
                  {form.text.length}/2000
                </p>
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving && <Loader2 size={16} className="animate-spin" />}
                  {editingReview ? "Update Review" : "Create Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
