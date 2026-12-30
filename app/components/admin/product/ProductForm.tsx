
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { toast } from "sonner";
import RichTextEditor from "@/app/components/admin/product/RichTextEditor";

interface LocalizedText {
  en: string;
  bn: string;
}

interface ProductImage {
  url: string;
  publicId: string;
}

interface Category {
  _id: string;
  name: LocalizedText;
  slug: LocalizedText;
  parentCategory?: string | { _id: string } | null;
  status: "active" | "inactive";
}

interface ColorVariant {
  name: LocalizedText;
  quantity: number;
  images: ProductImage[];
}

export interface ProductData {
  _id?: string;
  name: LocalizedText;
  slug: string;
  sku: string;
  price: number;
  discountPrice: number;
  wholesalePrice: number;
  currency: string;
  images: ProductImage[];
  colorFamily: ColorVariant[];
  totalQuantity: number;
  productDetails: LocalizedText;
  specificationsOf: Record<string, string>;
  flashSale: boolean;
  category: string;
  status: "active" | "inactive";
}

interface ProductFormProps {
  mode: "create" | "edit";
  initialData?: ProductData;
}

const emptyProduct: ProductData = {
  name: { en: "", bn: "" },
  slug: "",
  sku: "",
  price: 0,
  discountPrice: 0,
  wholesalePrice: 0,
  currency: "BDT",
  images: [],
  colorFamily: [],
  totalQuantity: 0,
  productDetails: { en: "", bn: "" },
  specificationsOf: {},
  flashSale: false,
  category: "",
  status: "active",
};

function getParentId(
  parent: Category["parentCategory"]
): string | null {
  if (!parent) return null;
  return typeof parent === "string" ? parent : parent._id;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function ProductForm({
  mode,
  initialData,
}: ProductFormProps) {
  const [form, setForm] = useState<ProductData>({
    ...emptyProduct,
    ...initialData,
  });

  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryPath, setSelectedCategoryPath] = useState<string[]>(
    initialData?.category ? [initialData.category] : []
  );

  const [newImages, setNewImages] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [saving, setSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const totalVariantStock = useMemo(
    () =>
      form.colorFamily.reduce(
        (total, variant) => total + Math.max(0, Number(variant.quantity) || 0),
        0
      ),
    [form.colorFamily]
  );

  const totalStock =
    form.colorFamily.length > 0
      ? totalVariantStock
      : Math.max(0, Number(form.totalQuantity) || 0);

  // ─── Load Categories ─────────────────────────────────

  useEffect(() => {
    async function loadCategories() {
      try {
        const response = await fetch("/api/categories", {
          credentials: "include",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load categories.");
        }

        const categoryList = Array.isArray(result.data)
          ? result.data
          : Array.isArray(result.data?.categories)
            ? result.data.categories
            : [];

        setCategories(
          categoryList.filter(
            (category: Category) => category.status === "active"
          )
        );

        // Rebuild the selected category hierarchy for editing.
        if (initialData?.category) {
          const path: string[] = [];
          let current = categoryList.find(
            (category: Category) => category._id === initialData.category
          );

          while (current) {
            path.unshift(current._id);

            const parentId = getParentId(current.parentCategory);

            if (!parentId) break;

            current = categoryList.find(
              (category: Category) => category._id === parentId
            );
          }

          setSelectedCategoryPath(path);
        }
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load categories."
        );
      } finally {
        setLoadingCategories(false);
      }
    }

    loadCategories();
  }, [initialData?.category]);

  // ─── Category Dropdown Levels ────────────────────────

  const categoryLevels = useMemo(() => {
    const levels: Category[][] = [];

    let parentId: string | null = null;

    for (let index = 0; index <= selectedCategoryPath.length; index++) {
      const options = categories.filter(
        (category) => getParentId(category.parentCategory) === parentId
      );

      if (!options.length) break;

      levels.push(options);

      const selectedId = selectedCategoryPath[index];

      if (!selectedId) break;

      const selected = options.find(
        (category) => category._id === selectedId
      );

      if (!selected) break;

      parentId = selected._id;
    }

    return levels;
  }, [categories, selectedCategoryPath]);

  // ─── Form Field Update ───────────────────────────────

  function updateField<K extends keyof ProductData>(
    field: K,
    value: ProductData[K]
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function updateLocalizedField(
    field: "name" | "productDetails",
    language: "en" | "bn",
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: {
        ...previous[field],
        [language]: value,
      },
    }));
  }

  function handleEnglishNameChange(value: string) {
    setForm((previous) => ({
      ...previous,
      name: {
        ...previous.name,
        en: value,
      },
      slug:
        mode === "create" || !previous.slug
          ? slugify(value)
          : previous.slug,
    }));
  }

  // ─── Category Selection ─────────────────────────────

  function handleCategoryChange(level: number, categoryId: string) {
    setSelectedCategoryPath((previous) => {
      const next = previous.slice(0, level);

      if (categoryId) {
        next[level] = categoryId;
      }

      return next;
    });

    updateField("category", categoryId);
  }

  const selectedLeafCategory =
    selectedCategoryPath[selectedCategoryPath.length - 1] || "";

  // ─── Color Variants ──────────────────────────────────

  function addColorVariant() {
    setForm((previous) => ({
      ...previous,
      colorFamily: [
        ...previous.colorFamily,
        {
          name: { en: "", bn: "" },
          quantity: 0,
          images: [],
        },
      ],
    }));
  }

  function updateColorVariant(
    index: number,
    field: "en" | "bn" | "quantity",
    value: string | number
  ) {
    setForm((previous) => ({
      ...previous,
      colorFamily: previous.colorFamily.map((variant, i) => {
        if (i !== index) return variant;

        if (field === "quantity") {
          return {
            ...variant,
            quantity: Math.max(0, Number(value) || 0),
          };
        }

        return {
          ...variant,
          name: {
            ...variant.name,
            [field]: value,
          },
        };
      }),
    }));
  }

  function removeColorVariant(index: number) {
    setForm((previous) => ({
      ...previous,
      colorFamily: previous.colorFamily.filter((_, i) => i !== index),
    }));
  }

  // ─── Specifications ─────────────────────────────────

  function addSpecification() {
    const key = `Specification ${Object.keys(form.specificationsOf).length + 1}`;

    updateField("specificationsOf", {
      ...form.specificationsOf,
      [key]: "",
    });
  }

  function updateSpecification(
    oldKey: string,
    newKey: string,
    value: string
  ) {
    const updated = { ...form.specificationsOf };
    delete updated[oldKey];

    updated[newKey] = value;

    updateField("specificationsOf", updated);
  }

  function removeSpecification(key: string) {
    const updated = { ...form.specificationsOf };
    delete updated[key];

    updateField("specificationsOf", updated);
  }

  // ─── Image Selection ─────────────────────────────────

  function addFiles(files: FileList | File[]) {
    const selected = Array.from(files);

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
    ];

    const validFiles = selected.filter((file) => {
      if (!allowedTypes.includes(file.type)) {
        toast.error(`${file.name}: Unsupported image format.`);
        return false;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name}: Image must be smaller than 5MB.`);
        return false;
      }

      return true;
    });

    setNewImages((previous) => [
      ...previous,
      ...validFiles,
    ]);
  }

  function removeNewImage(index: number) {
    setNewImages((previous) =>
      previous.filter((_, i) => i !== index)
    );
  }

  async function deleteExistingImage(image: ProductImage) {
    if (!form._id) return;

    if (!window.confirm("Delete this product image?")) return;

    try {
      const response = await fetch(
        `/api/products/${form._id}/images`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            publicId: image.publicId,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Image deletion failed.");
      }

      updateField("images", result.data);

      toast.success("Image deleted successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Image deletion failed."
      );
    }
  }

  // ─── Submit Form ─────────────────────────────────────

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.name.en.trim() || !form.name.bn.trim()) {
      toast.error("Enter the product name in both languages.");
      return;
    }

    if (!form.slug.trim() || !form.sku.trim()) {
      toast.error("Product slug and SKU are required.");
      return;
    }

    if (Number(form.price) < 0) {
      toast.error("Price cannot be negative.");
      return;
    }

    if (!selectedLeafCategory) {
      toast.error("Please select a product category.");
      return;
    }

    if (
      form.discountPrice > 0 &&
      form.discountPrice > form.price
    ) {
      toast.error("Discount price cannot exceed regular price.");
      return;
    }

    if (
      form.colorFamily.some(
        (variant) => !variant.name.en.trim() || !variant.name.bn.trim()
      )
    ) {
      toast.error("Complete both language names for every color variant.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        name: form.name,
        slug: form.slug,
        sku: form.sku,
        price: Number(form.price),
        discountPrice: Number(form.discountPrice),
        wholesalePrice: Number(form.wholesalePrice),
        currency: form.currency,
        colorFamily: form.colorFamily,
        totalQuantity: totalStock,
        productDetails: form.productDetails,
        specificationsOf: form.specificationsOf,
        flashSale: form.flashSale,
        category: selectedLeafCategory,
        status: form.status,
      };

      const endpoint =
        mode === "create"
          ? "/api/products"
          : `/api/products/${form._id}`;

      const response = await fetch(endpoint, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Product save failed.");
      }

      const productId = result.data._id || form._id;

      if (!productId) {
        throw new Error("Product ID was not returned by the server.");
      }

      // Upload selected images after product creation/update.
      if (newImages.length > 0) {
        const formData = new FormData();

        newImages.forEach((file) => {
          formData.append("images", file);
        });

        const imageResponse = await fetch(
          `/api/products/${productId}/images`,
          {
            method: "POST",
            body: formData,
          }
        );

        const imageResult = await imageResponse.json();

        if (!imageResponse.ok) {
          throw new Error(
            imageResult.message ||
              "Product saved, but image upload failed."
          );
        }
      }

      toast.success(
        mode === "create"
          ? "Product created successfully."
          : "Product updated successfully."
      );

      window.location.href = "/admin/products";
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      {/* ─── Header ─────────────────────────────────── */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/admin/products"
            className="mb-3 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft size={16} />
            Back to Products
          </Link>

          <h1 className="text-2xl font-bold">
            {mode === "create" ? "Create Product" : "Edit Product"}
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            {mode === "create"
              ? "Add a new product to your store."
              : "Update product information and inventory."}
          </p>
        </div>

        <div className="flex gap-2">
          <Link
            href="/admin/products"
            className="rounded-lg border px-4 py-2.5 text-sm font-medium hover:bg-muted"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving && <Loader2 size={16} className="animate-spin" />}
            {mode === "create" ? "Create Product" : "Save Changes"}
          </button>
        </div>
      </div>

      {/* ─── Product Information ─────────────────────── */}

      <section className="rounded-xl border bg-card p-5">
        <h2 className="text-lg font-semibold">Basic Information</h2>

        <div className="mt-5 grid gap-5 md:grid-cols-2">

          <Field label="Product Name (English)" required>
            <input
              required
              value={form.name.en}
              onChange={(e) => handleEnglishNameChange(e.target.value)}
              placeholder="Premium Wireless Headphone"
              className="input-field"
            />
          </Field>

          <Field label="Product Name (Bangla)" required>
            <input
              required
              value={form.name.bn}
              onChange={(e) =>
                updateLocalizedField("name", "bn", e.target.value)
              }
              placeholder="প্রিমিয়াম ওয়্যারলেস হেডফোন"
              className="input-field"
            />
          </Field>

          <Field label="Product Slug" required>
            <input
              required
              value={form.slug}
              onChange={(e) => updateField("slug", slugify(e.target.value))}
              placeholder="premium-wireless-headphone"
              className="input-field"
            />
          </Field>

          <Field label="SKU" required>
            <input
              required
              value={form.sku}
              onChange={(e) =>
                updateField("sku", e.target.value.toUpperCase())
              }
              placeholder="WH-1001"
              className="input-field"
            />
          </Field>

        </div>
      </section>

      {/* ─── Pricing ─────────────────────────────────── */}

      <section className="rounded-xl border bg-card p-5">
        <h2 className="text-lg font-semibold">Pricing</h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

          <Field label="Regular Price (৳)" required>
            <input
              type="number"
              min="0"
              required
              value={form.price}
              onChange={(e) => updateField("price", Number(e.target.value))}
              className="input-field"
            />
          </Field>

          <Field label="Discount Price (৳)">
            <input
              type="number"
              min="0"
              value={form.discountPrice}
              onChange={(e) =>
                updateField("discountPrice", Number(e.target.value))
              }
              className="input-field"
            />
          </Field>

          <Field label="Wholesale Price (৳)">
            <input
              type="number"
              min="0"
              value={form.wholesalePrice}
              onChange={(e) =>
                updateField("wholesalePrice", Number(e.target.value))
              }
              className="input-field"
            />
          </Field>

          <Field label="Currency">
            <select
              value={form.currency}
              onChange={(e) => updateField("currency", e.target.value)}
              className="input-field"
            >
              <option value="BDT">BDT (৳)</option>
              <option value="USD">USD ($)</option>
            </select>
          </Field>

        </div>
      </section>

      {/* ─── Category ────────────────────────────────── */}

      <section className="rounded-xl border bg-card p-5">
        <h2 className="text-lg font-semibold">Product Category</h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Select the main category first, then choose its nested subcategory.
        </p>

        {loadingCategories ? (
          <div className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 size={16} className="animate-spin" />
            Loading categories...
          </div>
        ) : categories.length === 0 ? (
          <p className="mt-5 text-sm text-red-500">
            No active categories found. Create a category first.
          </p>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categoryLevels.map((level, index) => (
              <Field
                key={index}
                label={
                  index === 0
                    ? "Main Category"
                    : `Subcategory Level ${index}`
                }
              >
                <select
                  value={selectedCategoryPath[index] || ""}
                  onChange={(e) =>
                    handleCategoryChange(index, e.target.value)
                  }
                  className="input-field"
                >
                  <option value="">Select category</option>

                  {level.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name.en} / {category.name.bn}
                    </option>
                  ))}
                </select>
              </Field>
            ))}
          </div>
        )}

        {selectedLeafCategory && (
          <p className="mt-4 text-xs text-green-600">
            Selected leaf category:{" "}
            {categories.find((item) => item._id === selectedLeafCategory)
              ?.name.en || "Selected"}
          </p>
        )}
      </section>

      {/* ─── Product Images ──────────────────────────── */}

      <section className="rounded-xl border bg-card p-5">
        <h2 className="text-lg font-semibold">Product Images</h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Upload JPG, PNG, WEBP or AVIF images. Maximum 5MB per image.
        </p>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            addFiles(e.dataTransfer.files);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`mt-5 flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition ${
            dragging
              ? "border-primary bg-primary/5"
              : "border-border hover:border-primary"
          }`}
        >
          <UploadCloud size={30} className="text-muted-foreground" />

          <p className="mt-3 text-sm font-semibold">
            Drag and drop images here
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            or click to browse files
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple
            hidden
            onChange={(e) => {
              if (e.target.files) addFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </div>

        {/* Existing Cloudinary Images */}

        {form.images.length > 0 && (
          <div className="mt-5">
            <p className="mb-3 text-sm font-medium">
              Uploaded Images
            </p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
              {form.images.map((image) => (
                <div
                  key={image.publicId}
                  className="group relative aspect-square overflow-hidden rounded-lg border"
                >
                  <Image
                    src={image.url}
                    alt="Product image"
                    fill
                    unoptimized
                    sizes="150px"
                    className="object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => deleteExistingImage(image)}
                    className="absolute right-2 top-2 rounded-md bg-red-600 p-2 text-white opacity-100 transition hover:bg-red-700 sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pending Images */}

        {newImages.length > 0 && (
          <div className="mt-5">
            <p className="mb-3 text-sm font-medium">
              Images Waiting for Upload ({newImages.length})
            </p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
              {newImages.map((file, index) => (
                <div
                  key={`${file.name}-${index}`}
                  className="relative aspect-square overflow-hidden rounded-lg border bg-muted"
                >
                  <img
                    src={URL.createObjectURL(file)}
                    alt={file.name}
                    className="h-full w-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => removeNewImage(index)}
                    className="absolute right-2 top-2 rounded-md bg-red-600 p-2 text-white hover:bg-red-700"
                  >
                    <X size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ─── Color Variants ──────────────────────────── */}

      <section className="rounded-xl border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Color Variants</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Add available product colors and their stock quantities.
            </p>
          </div>

          <button
            type="button"
            onClick={addColorVariant}
            className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium hover:bg-muted"
          >
            <Plus size={16} />
            Add Color
          </button>
        </div>

        {form.colorFamily.length === 0 ? (
          <div className="mt-5 rounded-lg bg-muted/50 p-5 text-center text-sm text-muted-foreground">
            No color variants. You can enter general stock below.
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {form.colorFamily.map((variant, index) => (
              <div
                key={index}
                className="rounded-lg border p-4"
              >
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm font-semibold">
                    Color Variant {index + 1}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeColorVariant(index)}
                    className="rounded-md p-2 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <Field label="Color (English)">
                    <input
                      value={variant.name.en}
                      onChange={(e) =>
                        updateColorVariant(index, "en", e.target.value)
                      }
                      placeholder="Black"
                      className="input-field"
                    />
                  </Field>

                  <Field label="Color (Bangla)">
                    <input
                      value={variant.name.bn}
                      onChange={(e) =>
                        updateColorVariant(index, "bn", e.target.value)
                      }
                      placeholder="কালো"
                      className="input-field"
                    />
                  </Field>

                  <Field label="Quantity">
                    <input
                      type="number"
                      min="0"
                      value={variant.quantity}
                      onChange={(e) =>
                        updateColorVariant(
                          index,
                          "quantity",
                          Number(e.target.value)
                        )
                      }
                      className="input-field"
                    />
                  </Field>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {form.colorFamily.length === 0 && (
            <Field label="Available Quantity">
              <input
                type="number"
                min="0"
                value={form.totalQuantity}
                onChange={(e) =>
                  updateField("totalQuantity", Number(e.target.value))
                }
                className="input-field"
              />
            </Field>
          )}

          <div className="rounded-lg bg-muted/50 p-4">
            <p className="text-xs text-muted-foreground">
              Total Product Stock
            </p>

            <p className="mt-1 text-2xl font-bold tabular-nums">
              {totalStock}
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              {form.colorFamily.length > 0
                ? "Calculated from color variants"
                : "General stock quantity"}
            </p>
          </div>
        </div>
      </section>

      {/* ─── Product Details ─────────────────────────── */}

      <section className="rounded-xl border bg-card p-5">
        <h2 className="text-lg font-semibold">Product Details</h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Add product descriptions in both languages.
        </p>

        <div className="mt-5 grid gap-6">
          <Field label="Description (English)">
            <RichTextEditor
              value={form.productDetails.en}
              onChange={(value) =>
                updateLocalizedField("productDetails", "en", value)
              }
              placeholder="Write product details in English..."
            />
          </Field>

          <Field label="Description (Bangla)">
            <RichTextEditor
              value={form.productDetails.bn}
              onChange={(value) =>
                updateLocalizedField("productDetails", "bn", value)
              }
              placeholder="পণ্যের বিস্তারিত বাংলায় লিখুন..."
            />
          </Field>
        </div>
      </section>

      {/* ─── Specifications ──────────────────────────── */}

      <section className="rounded-xl border bg-card p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">
              Product Specifications
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Add dynamic specifications such as brand and warranty.
            </p>
          </div>

          <button
            type="button"
            onClick={addSpecification}
            className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium hover:bg-muted"
          >
            <Plus size={16} />
            Add
          </button>
        </div>

        <div className="mt-5 space-y-3">
          {Object.entries(form.specificationsOf).map(
            ([key, value], index) => (
              <div
                key={`${key}-${index}`}
                className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]"
              >
                <input
                  value={key}
                  onChange={(e) =>
                    updateSpecification(key, e.target.value, value)
                  }
                  placeholder="Specification name"
                  className="input-field"
                />

                <input
                  value={value}
                  onChange={(e) =>
                    updateSpecification(key, key, e.target.value)
                  }
                  placeholder="Specification value"
                  className="input-field"
                />

                <button
                  type="button"
                  onClick={() => removeSpecification(key)}
                  className="flex h-10 items-center justify-center rounded-lg border px-3 text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            )
          )}

          {Object.keys(form.specificationsOf).length === 0 && (
            <p className="rounded-lg bg-muted/50 p-4 text-center text-sm text-muted-foreground">
              No specifications added.
            </p>
          )}
        </div>
      </section>

      {/* ─── Publishing ──────────────────────────────── */}

      <section className="rounded-xl border bg-card p-5">
        <h2 className="text-lg font-semibold">Publishing Settings</h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Product Status">
            <select
              value={form.status}
              onChange={(e) =>
                updateField(
                  "status",
                  e.target.value as "active" | "inactive"
                )
              }
              className="input-field"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </Field>

          <div className="flex items-center gap-3 rounded-lg border p-3">
            <input
              id="flashSale"
              type="checkbox"
              checked={form.flashSale}
              onChange={(e) =>
                updateField("flashSale", e.target.checked)
              }
              className="h-4 w-4 accent-primary"
            />

            <label htmlFor="flashSale" className="cursor-pointer">
              <span className="block text-sm font-semibold">
                Flash Sale Product
              </span>

              <span className="text-xs text-muted-foreground">
                Include this product in flash sale listings.
              </span>
            </label>
          </div>
        </div>
      </section>

      {/* ─── Bottom Actions ──────────────────────────── */}

      <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
        <Link
          href="/admin/products"
          className="rounded-lg border px-5 py-3 text-center text-sm font-medium hover:bg-muted"
        >
          Cancel
        </Link>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60"
        >
          {saving && <Loader2 size={16} className="animate-spin" />}

          {mode === "create"
            ? "Create Product"
            : "Update Product"}
        </button>
      </div>

    </form>
  );
}

// ─── Reusable Field ────────────────────────────────────

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium">
        {label}

        {required && (
          <span className="ml-1 text-red-500">*</span>
        )}
      </label>

      {children}
    </div>
  );
}
