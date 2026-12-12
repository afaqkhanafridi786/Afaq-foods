import type { Metadata } from "next";
import { listAdminCategories } from "@/server/queries/admin";
import { CategoryManager } from "@/components/admin/CategoryManager";

export const metadata: Metadata = {
  title: "Admin Categories",
};

export default async function AdminCategoriesPage() {
  const categories = await listAdminCategories();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-text sm:text-3xl">Categories</h1>
      <CategoryManager categories={categories} />
    </div>
  );
}
