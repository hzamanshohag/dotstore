
import { Suspense } from "react";
import { notFound } from "next/navigation";

import { requireRole } from "@/lib/auth-guard";
import { connectDB } from "@/lib/mongodb";
import { getProductById } from "@/services/product.service";

import ProductForm, {
  type ProductData,
} from "@/app/components/admin/product/ProductForm";

interface EditProductPageProps {
  params: Promise<{
    id: string;
  }>;
}
interface ProductImage {
  url: string;
  publicId: string;
}

interface ColorFamily {
  name: {
    en: string;
    bn: string;
  };
  quantity: number;
  images?: ProductImage[];
}
async function EditProductContent({
  params,
}: EditProductPageProps) {
  // Admin authentication
  await requireRole("admin");

  // Database connection
  await connectDB();

  // Get product ID
  const { id } = await params;

  // Fetch product
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  // Convert category ID
  const categoryValue = product.category as unknown as
    | string
    | { _id: unknown };

  const categoryId =
    typeof categoryValue === "object" &&
    categoryValue !== null &&
    "_id" in categoryValue
      ? String(categoryValue._id)
      : String(categoryValue);

  // Convert specifications Map to object
  const specifications =
    product.specificationsOf instanceof Map
      ? Object.fromEntries(product.specificationsOf)
      : product.specificationsOf || {};

  // Prepare initial form data
  const initialData: ProductData = {
    _id: String(product._id),

    name: {
      en: product.name.en,
      bn: product.name.bn,
    },

    slug: product.slug,
    sku: product.sku,

    price: product.price,
    discountPrice: product.discountPrice,
    wholesalePrice: product.wholesalePrice,
    currency: product.currency,

    images: (product.images || []).map((image: ProductImage) => ({
      url: image.url,
      publicId: image.publicId,
    })),

    colorFamily: (product.colorFamily || []).map((color: ColorFamily) => ({
      name: {
        en: color.name.en,
        bn: color.name.bn,
      },
      quantity: color.quantity,
      images: color.images || [],
    })),

    totalQuantity: product.totalQuantity,

    productDetails: {
      en: product.productDetails?.en || "",
      bn: product.productDetails?.bn || "",
    },

    specificationsOf:
      specifications as Record<string, string>,

    flashSale: product.flashSale,

    category: categoryId,

    status: product.status,
  };

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <ProductForm
        mode="edit"
        initialData={initialData}
      />
    </div>
  );
}

export default function EditProductPage({
  params,
}: EditProductPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-60 items-center justify-center">
          <p className="text-sm text-muted-foreground">
            Loading product information...
          </p>
        </div>
      }
    >
      <EditProductContent params={params} />
    </Suspense>
  );
}
