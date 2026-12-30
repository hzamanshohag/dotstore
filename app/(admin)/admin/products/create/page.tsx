
import { Suspense } from "react";

import { requireRole } from "@/lib/auth-guard";
import ProductForm from "@/app/components/admin/product/ProductForm";

async function CreateProductContent() {
  await requireRole("admin");

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <ProductForm mode="create" />
    </div>
  );
}

export default function CreateProductPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-center">
          Loading product form...
        </div>
      }
    >
      <CreateProductContent />
    </Suspense>
  );
}
