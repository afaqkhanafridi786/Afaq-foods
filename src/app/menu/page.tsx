import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { PageContainer } from "@/components/ui/PageContainer";
import { EmptyState, LoadingState } from "@/components/ui/States";
import { ProductCard } from "@/components/menu/ProductCard";
import { getActiveCategories, getAvailableProducts } from "@/server/queries/catalogue";

export const metadata: Metadata = {
  title: "Menu",
  description: "Explore Afaq Foods burgers, fries, shawarma, and paratha rolls.",
};

async function MenuContent({
  categorySlug,
  search,
}: {
  categorySlug?: string;
  search?: string;
}) {
  const [categories, products] = await Promise.all([
    getActiveCategories(),
    getAvailableProducts(categorySlug, search),
  ]);

  return (
    <div className="space-y-8">
      {/* Category filter chips */}
      <div className="flex flex-wrap items-center gap-2" role="navigation" aria-label="Menu categories">
        <Link
          href="/menu"
          className={`min-h-[40px] inline-flex items-center rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
            !categorySlug
              ? "bg-brand-black text-brand-yellow"
              : "border border-border bg-surface text-text hover:bg-gray-100"
          }`}
        >
          All Items
        </Link>
        {categories.map((cat) => {
          const active = categorySlug === cat.slug;
          return (
            <Link
              key={cat.id}
              href={`/menu?category=${cat.slug}`}
              className={`min-h-[40px] inline-flex items-center rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                active
                  ? "bg-brand-black text-brand-yellow"
                  : "border border-border bg-surface text-text hover:bg-gray-100"
              }`}
            >
              {cat.name}
            </Link>
          );
        })}
      </div>

      {/* Product Grid */}
      {products.length === 0 ? (
        <EmptyState
          title="No menu items found"
          description="There are no products matching this category right now."
          action={
            <Link
              href="/menu"
              className="inline-flex min-h-[40px] items-center rounded-[10px] bg-brand-yellow px-4 py-2 text-sm font-semibold text-brand-black"
            >
              View All Categories
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default async function MenuPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const params = await searchParams;
  return (
    <PageContainer className="py-10 sm:py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-text sm:text-4xl">Our Menu</h1>
        <p className="mt-2 text-sm text-muted sm:text-base">
          Freshly prepared burgers, fries, shawarma, and paratha rolls in PKR.
        </p>
      </div>
      <Suspense fallback={<LoadingState message="Loading menu..." />}>
        <MenuContent categorySlug={params.category} search={params.q} />
      </Suspense>
    </PageContainer>
  );
}
