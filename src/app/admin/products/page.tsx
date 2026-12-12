import type { Metadata } from "next";
import {
  listAdminCategories,
  listAdminProducts,
  listAllAddOns,
} from "@/server/queries/admin";
import { ProductManager } from "@/components/admin/ProductManager";

export const metadata: Metadata = {
  title: "Admin Products",
};

export default async function AdminProductsPage() {
  const [products, categories, addOns] = await Promise.all([
    listAdminProducts(),
    listAdminCategories(),
    listAllAddOns(),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-text sm:text-3xl">Products</h1>
      <ProductManager
        products={products}
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        addOns={addOns}
      />
    </div>
  );
}
