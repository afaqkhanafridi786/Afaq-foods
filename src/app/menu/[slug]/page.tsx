import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageContainer } from "@/components/ui/PageContainer";
import { LoadingState } from "@/components/ui/States";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatPKR } from "@/lib/utils/format";
import { getProductBySlug } from "@/server/queries/catalogue";
import { ProductCustomizationForm } from "@/components/menu/ProductCustomizationForm";

export const metadata: Metadata = {
  title: "Product Details",
};

async function ProductDetailContent({ slug }: { slug: string }) {
  const product = await getProductBySlug(slug);
  if (!product || !product.category.isActive) {
    notFound();
  }

  const addOns = product.addOns.map((pa) => pa.addOn);

  return (
    <div className="space-y-6">
      <Link href={`/menu?category=${product.category.slug}`} className="inline-block text-sm font-medium text-muted hover:text-text">
        ← Back to {product.category.name}
      </Link>

      <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <div className="overflow-hidden rounded-[18px] border border-border bg-brand-black aspect-[4/3]">
          <img
            src={product.imageUrl || "/images/menu/burger.svg"}
            alt={product.name}
            className={`h-full w-full object-cover ${!product.isAvailable ? "opacity-50 grayscale" : ""}`}
          />
        </div>

        <div className="rounded-[18px] border border-border bg-surface p-6 sm:p-8 space-y-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-red">
                {product.category.name}
              </span>
              {product.isAvailable ? (
                <StatusBadge tone="success">Available</StatusBadge>
              ) : (
                <StatusBadge tone="error">Currently Unavailable</StatusBadge>
              )}
            </div>
            <h1 className="mt-2 text-2xl font-bold text-text sm:text-3xl">{product.name}</h1>
            <p className="mt-2 text-2xl font-extrabold text-brand-black">
              {formatPKR(product.pricePaisa)}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              {product.description}
            </p>
          </div>

          <ProductCustomizationForm
            product={{
              id: product.id,
              name: product.name,
              slug: product.slug,
              pricePaisa: product.pricePaisa,
              imageUrl: product.imageUrl,
              isAvailable: product.isAvailable,
            }}
            addOns={addOns}
          />
        </div>
      </div>
    </div>
  );
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <PageContainer className="py-10 sm:py-12">
      <Suspense fallback={<LoadingState message="Loading product..." />}>
        <ProductDetailContent slug={slug} />
      </Suspense>
    </PageContainer>
  );
}
