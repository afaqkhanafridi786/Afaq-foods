"use client";

import Link from "next/link";
import { useState } from "react";
import { formatPKR } from "@/lib/utils/format";
import { StatusBadge } from "@/components/ui/StatusBadge";

export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  description: string;
  pricePaisa: number;
  imageUrl: string;
  isAvailable: boolean;
  category: {
    name: string;
    slug: string;
  };
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const [imgSrc, setImgSrc] = useState(product.imageUrl || "/images/menu/burger.svg");

  return (
    <article className="flex flex-col overflow-hidden rounded-[16px] border border-border bg-surface transition-shadow hover:shadow-md">
      <Link href={`/menu/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-brand-black">
        <img
          src={imgSrc}
          alt={product.name}
          onError={() => setImgSrc("/images/menu/burger.svg")}
          className={`h-full w-full object-cover transition-transform duration-300 hover:scale-105 ${
            !product.isAvailable ? "opacity-50 grayscale" : ""
          }`}
        />
        {!product.isAvailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <StatusBadge tone="error">Currently Unavailable</StatusBadge>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-brand-red">
              {product.category.name}
            </span>
            {product.isAvailable ? (
              <StatusBadge tone="success">Available</StatusBadge>
            ) : (
              <StatusBadge tone="error">Out of stock</StatusBadge>
            )}
          </div>
          <Link href={`/menu/${product.slug}`} className="mt-1.5 block">
            <h3 className="text-lg font-bold text-text hover:text-brand-red transition-colors">
              {product.name}
            </h3>
          </Link>
          <p className="mt-1 line-clamp-2 text-sm text-muted">{product.description}</p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3">
          <span className="text-base font-extrabold text-text sm:text-lg">
            {formatPKR(product.pricePaisa)}
          </span>
          {product.isAvailable ? (
            <Link
              href={`/menu/${product.slug}`}
              className="inline-flex min-h-[40px] items-center justify-center rounded-[10px] bg-brand-yellow px-4 py-2 text-sm font-semibold text-brand-black transition-colors hover:bg-[#f0ba18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow"
            >
              Order / Customize
            </Link>
          ) : (
            <span className="inline-flex min-h-[40px] items-center justify-center rounded-[10px] bg-gray-100 px-4 py-2 text-sm font-medium text-muted">
              Unavailable
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
