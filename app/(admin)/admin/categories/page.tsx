
"use client";

import {
  ChevronRight,
  Folder,
  FolderTree,
  Layers3,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import ImageUpload from "@/app/components/admin/category/ImageUpload";

interface Category {
  _id: string;
  name: {
    en: string;
    bn: string;
  };
  slug: {
    en: string;
    bn: string;
  };
  parentCategory:
    | string
    | {
        _id: string;
        name: {
          en: string;
          bn: string;
        };
      }
    | null;
  image: string;
  status: "active" | "inactive";
  createdAt?: string;
}

interface CategoryFormData {
  name: {
    en: string;
    bn: string;
  };
  slug: {
    en: string;
    bn: string;
  };
  parentCategory: string;
  image: string;
  status: "active" | "inactive";
}

const initialForm: CategoryFormData = {
  name: { en: "", bn: "" },
  slug: { en: "", bn: "" },
  parentCategory: "",
  image: "",
  status: "active",
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<CategoryFormData>(initialForm);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");

  // Get parent category ID
  const getParentId = (category: Category): string => {
    if (!category.parentCategory) return "";

    return typeof category.parentCategory === "string"
      ? category.parentCategory
      : category.parentCategory._id;
  };

  // Fetch all categories
  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);

      const response = await fetch("/api/categories", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch categories");
      }

      setCategories(result.data || []);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to fetch categories"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial category loading
  useEffect(() => {
    let ignore = false;

    const loadCategories = async () => {
      try {
        const response = await fetch("/api/categories", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to fetch categories");
        }

        if (!ignore) {
          setCategories(result.data || []);
        }
      } catch (err) {
        if (!ignore) {
          toast.error(
            err instanceof Error ? err.message : "Failed to fetch categories"
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    void loadCategories();

    return () => {
      ignore = true;
    };
  }, []);

  // Reset form
  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setShowForm(false);
  };

  // English slug generator
  const generateSlug = (value: string): string => {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  };

  // Handle English name
  const handleEnglishName = (value: string) => {
    setForm((prev) => ({
      ...prev,
      name: {
        ...prev.name,
        en: value,
      },
      slug: {
        ...prev.slug,
        en: generateSlug(value),
      },
    }));
  };

  // Handle Bangla name
  const handleBanglaName = (value: string) => {
    setForm((prev) => ({
      ...prev,
      name: {
        ...prev.name,
        bn: value,
      },
    }));
  };

  // Edit category
  const handleEdit = (category: Category) => {
    setEditingId(category._id);

    setForm({
      name: category.name,
      slug: category.slug,
      parentCategory: getParentId(category),
      image: category.image || "",
      status: category.status,
    });

    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Submit category
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!form.name.en.trim() || !form.name.bn.trim()) {
      toast.error("Both English and Bangla names are required.");
      return;
    }

    if (!form.slug.en.trim() || !form.slug.bn.trim()) {
      toast.error("Both English and Bangla slugs are required.");
      return;
    }

    if (editingId && form.parentCategory === editingId) {
      toast.error("A category cannot be its own parent.");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        name: form.name,
        slug: form.slug,
        parentCategory: form.parentCategory || null,
        image: form.image,
        status: form.status,
      };

      const response = await fetch(
        editingId ? `/api/categories/${editingId}` : "/api/categories",
        {
          method: editingId ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to save category");
      }

      toast.success(
        editingId
          ? "Category updated successfully!"
          : "Category created successfully!"
      );

      resetForm();
      await fetchCategories();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Delete category
  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      const response = await fetch(`/api/categories/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete category");
      }

      toast.success("Category deleted successfully!");

      await fetchCategories();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete category"
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Search categories
  const filteredCategories = categories.filter((category) => {
    const keyword = search.toLowerCase();

    return (
      category.name.en.toLowerCase().includes(keyword) ||
      category.name.bn.toLowerCase().includes(keyword) ||
      category.slug.en.toLowerCase().includes(keyword) ||
      category.slug.bn.toLowerCase().includes(keyword)
    );
  });

  // Main categories
  const mainCategories = categories.filter(
    (category) => !category.parentCategory
  );

  // Active categories
  const activeCategories = categories.filter(
    (category) => category.status === "active"
  );

  return (
    <div className="min-h-screen space-y-6 p-4 md:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <FolderTree size={16} />
            Admin / Categories
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">
            Category Management
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage your store categories and nested subcategories.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void fetchCategories()}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium hover:bg-muted disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            <Plus size={18} />
            Add Category
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Total Categories
            </p>
            <FolderTree className="text-primary" size={22} />
          </div>
          <h2 className="mt-3 text-3xl font-bold">
            {categories.length}
          </h2>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Main Categories
            </p>
            <Folder className="text-blue-500" size={22} />
          </div>
          <h2 className="mt-3 text-3xl font-bold">
            {mainCategories.length}
          </h2>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Active Categories
            </p>
            <Layers3 className="text-green-500" size={22} />
          </div>
          <h2 className="mt-3 text-3xl font-bold">
            {activeCategories.length}
          </h2>
        </div>
      </div>

      {/* Category Form */}
      {showForm && (
        <div className="rounded-xl border bg-card p-5 md:p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">
                {editingId ? "Edit Category" : "Create Category"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Add category information in English and Bangla.
              </p>
            </div>

            <button
              type="button"
              onClick={resetForm}
              disabled={submitting}
              aria-label="Close category form"
              className="rounded-lg p-2 hover:bg-muted"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Category Names */}
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Category Name (English) *
                </label>

                <input
                  type="text"
                  placeholder="e.g. Electronics"
                  value={form.name.en}
                  onChange={(e) => handleEnglishName(e.target.value)}
                  required
                  className="w-full rounded-lg border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Category Name (Bangla) *
                </label>

                <input
                  type="text"
                  placeholder="যেমন: ইলেকট্রনিক্স"
                  value={form.name.bn}
                  onChange={(e) => handleBanglaName(e.target.value)}
                  required
                  className="w-full rounded-lg border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                />
              </div>
            </div>

            {/* Slugs */}
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  English Slug *
                </label>

                <input
                  type="text"
                  placeholder="electronics"
                  value={form.slug.en}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      slug: {
                        ...prev.slug,
                        en: generateSlug(e.target.value),
                      },
                    }))
                  }
                  required
                  className="w-full rounded-lg border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                />

                <p className="mt-1 text-xs text-muted-foreground">
                  /category/{form.slug.en || "your-category"}
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Bangla Slug *
                </label>

                <input
                  type="text"
                  placeholder="electronics"
                  value={form.slug.bn}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      slug: {
                        ...prev.slug,
                        bn: e.target.value.trim().toLowerCase(),
                      },
                    }))
                  }
                  required
                  className="w-full rounded-lg border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                />
              </div>
            </div>

            {/* Parent Category */}
            <div>
              <label className="mb-2 block text-sm font-medium">
                Parent Category
              </label>

              <select
                value={form.parentCategory}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    parentCategory: e.target.value,
                  }))
                }
                className="w-full rounded-lg border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
              >
                <option value="">None (Main Category)</option>

                {categories
                  .filter((category) => category._id !== editingId)
                  .map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name.en} — {category.name.bn}
                    </option>
                  ))}
              </select>

              <p className="mt-1 text-xs text-muted-foreground">
                Select a parent to create a subcategory or nested category.
              </p>
            </div>

            {/* Image */}
            <div>
              <label className="mb-2 block text-sm font-medium">
                Category Image
              </label>

              <ImageUpload
                value={form.image}
                onChange={(url) =>
                  setForm((prev) => ({
                    ...prev,
                    image: url,
                  }))
                }
              />
            </div>

            {/* Status */}
            <div>
              <label className="mb-2 block text-sm font-medium">
                Category Status
              </label>

              <select
                value={form.status}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    status: e.target.value as "active" | "inactive",
                  }))
                }
                className="w-full rounded-lg border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            {/* Buttons */}
            <div className="flex flex-wrap justify-end gap-3 border-t pt-5">
              <button
                type="button"
                onClick={resetForm}
                disabled={submitting}
                className="rounded-lg border px-5 py-2.5 text-sm font-medium hover:bg-muted disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50"
              >
                {submitting && (
                  <Loader2 size={16} className="animate-spin" />
                )}

                {editingId ? "Update Category" : "Create Category"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Categories List */}
      <div className="overflow-hidden rounded-xl border bg-card">
        {/* Search Header */}
        <div className="flex flex-col justify-between gap-4 border-b p-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold">All Categories</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {filteredCategories.length} categories found
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />

            <input
              type="search"
              placeholder="Search categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border bg-background py-2.5 pl-10 pr-3 text-sm outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50 text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">English Slug</th>
                <th className="px-4 py-3 font-medium">Parent</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center">
                    <Loader2 className="mx-auto animate-spin" />
                    <p className="mt-2 text-muted-foreground">
                      Loading categories...
                    </p>
                  </td>
                </tr>
              ) : filteredCategories.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-16 text-center text-muted-foreground"
                  >
                    <FolderTree
                      size={35}
                      className="mx-auto mb-3 opacity-40"
                    />
                    No categories found.
                  </td>
                </tr>
              ) : (
                filteredCategories.map((category) => {
                  const parentId = getParentId(category);

                  const parent = categories.find(
                    (item) => item._id === parentId
                  );

                  return (
                    <tr
                      key={category._id}
                      className="transition hover:bg-muted/30"
                    >
                      {/* Category Name */}
                      <td className="min-w-64 px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
                            {category.image ? (
                              <Image
                                src={category.image}
                                alt={category.name.en}
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            ) : (
                              <Folder
                                size={20}
                                className="text-muted-foreground"
                              />
                            )}
                          </div>

                          <div>
                            <p className="font-medium">
                              {category.name.en}
                            </p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {category.name.bn}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Slug */}
                      <td className="px-4 py-3">
                        <code className="rounded bg-muted px-2 py-1 text-xs">
                          {category.slug.en}
                        </code>
                      </td>

                      {/* Parent */}
                      <td className="px-4 py-3">
                        {parent ? (
                          <div className="flex items-center gap-1.5">
                            <ChevronRight
                              size={14}
                              className="text-muted-foreground"
                            />
                            <span>{parent.name.en}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            Main Category
                          </span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            category.status === "active"
                              ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400"
                              : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400"
                          }`}
                        >
                          {category.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            title="Edit category"
                            aria-label={`Edit ${category.name.en}`}
                            onClick={() => handleEdit(category)}
                            className="rounded-lg border p-2 hover:bg-muted"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            title="Delete category"
                            aria-label={`Delete ${category.name.en}`}
                            disabled={deletingId === category._id}
                            onClick={() =>
                              void handleDelete(category._id)
                            }
                            className="rounded-lg border border-red-200 p-2 text-red-500 hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:hover:bg-red-950"
                          >
                            {deletingId === category._id ? (
                              <Loader2
                                size={15}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={15} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
