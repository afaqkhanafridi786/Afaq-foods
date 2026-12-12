"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { formatPKR } from "@/lib/utils/format";
import { Button } from "@/components/ui/Button";
import { useCart } from "@/components/cart/CartContext";

interface AddOnOption {
  id: string;
  name: string;
  description: string | null;
  pricePaisa: number;
}

interface ProductCustomizationFormProps {
  product: {
    id: string;
    name: string;
    slug: string;
    pricePaisa: number;
    imageUrl: string;
    isAvailable: boolean;
  };
  addOns: AddOnOption[];
}

export function ProductCustomizationForm({
  product,
  addOns,
}: ProductCustomizationFormProps) {
  const { addItem } = useCart();
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const selectedAddOns = addOns.filter((a) => selectedAddOnIds.includes(a.id));
  const addOnsTotal = selectedAddOns.reduce((sum, a) => sum + a.pricePaisa, 0);
  const lineTotalPaisa = quantity * (product.pricePaisa + addOnsTotal);

  function toggleAddOn(id: string) {
    setSelectedAddOnIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleAddToCart() {
    if (!product.isAvailable) return;
    addItem({
      productId: product.id,
      addOnIds: selectedAddOns.map((a) => a.id),
      quantity,
      cachedName: product.name,
      cachedSlug: product.slug,
      cachedImageUrl: product.imageUrl,
      cachedUnitPricePaisa: product.pricePaisa,
      cachedAddOns: selectedAddOns.map((a) => ({
        id: a.id,
        name: a.name,
        pricePaisa: a.pricePaisa,
      })),
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 3000);
  }

  return (
    <div className="space-y-6">
      {addOns.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-base font-bold text-text">Optional Add-ons</h2>
          <div className="space-y-2">
            {addOns.map((addOn) => {
              const checked = selectedAddOnIds.includes(addOn.id);
              return (
                <label
                  key={addOn.id}
                  className={`flex min-h-[48px] cursor-pointer items-center justify-between gap-3 rounded-[12px] border p-3.5 transition-colors ${
                    checked
                      ? "border-brand-red bg-red-50/50"
                      : "border-border bg-surface hover:bg-page"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAddOn(addOn.id)}
                      disabled={!product.isAvailable}
                      className="h-4 w-4 rounded border-border accent-brand-red"
                    />
                    <div>
                      <span className="block text-sm font-semibold text-text">
                        {addOn.name}
                      </span>
                      {addOn.description && (
                        <span className="block text-xs text-muted">{addOn.description}</span>
                      )}
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-text">
                    + {formatPKR(addOn.pricePaisa)}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Quantity & Total */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[14px] border border-border bg-page p-4">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-text">Quantity</span>
          <div className="inline-flex items-center rounded-[10px] border border-border bg-surface">
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={!product.isAvailable || quantity <= 1}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="flex h-10 w-10 items-center justify-center text-text hover:bg-page disabled:opacity-40"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-10 text-center text-sm font-bold text-text">{quantity}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              disabled={!product.isAvailable || quantity >= 50}
              onClick={() => setQuantity((q) => Math.min(50, q + 1))}
              className="flex h-10 w-10 items-center justify-center text-text hover:bg-page disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="text-right">
          <span className="block text-xs text-muted">Item Total</span>
          <span className="text-xl font-extrabold text-text">{formatPKR(lineTotalPaisa)}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          size="lg"
          disabled={!product.isAvailable}
          onClick={handleAddToCart}
          className="flex-1"
        >
          {addedFeedback ? (
            <>
              <Check className="h-5 w-5" aria-hidden="true" />
              <span>Added to Cart</span>
            </>
          ) : (
            <>
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              <span>{product.isAvailable ? "Add to Cart" : "Currently Unavailable"}</span>
            </>
          )}
        </Button>

        {addedFeedback && (
          <Link
            href="/cart"
            className="inline-flex min-h-[48px] items-center justify-center rounded-[12px] border border-brand-black bg-brand-black px-5 py-3 text-sm font-semibold text-brand-white hover:bg-brand-charcoal"
          >
            View Cart →
          </Link>
        )}
      </div>
    </div>
  );
}
