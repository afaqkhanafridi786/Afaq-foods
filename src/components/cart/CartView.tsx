"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, AlertTriangle } from "lucide-react";
import { useCart, buildCartLineKey } from "@/components/cart/CartContext";
import { validateCartAction } from "@/server/actions/checkout";
import { formatPKR } from "@/lib/utils/format";
import { Button } from "@/components/ui/Button";
import { EmptyState, LoadingState } from "@/components/ui/States";

export function CartView({ isAuthenticated }: { isAuthenticated: boolean }) {
  const { items, subtotalPaisa, isHydrated, updateQuantity, removeItem, syncItems } = useCart();
  const [validating, setValidating] = useState(false);
  const [warnings, setWarnings] = useState<string[]>([]);

  useEffect(() => {
    if (!isHydrated || items.length === 0) return;
    let cancelled = false;

    async function revalidate() {
      setValidating(true);
      try {
        const res = await validateCartAction(
          items.map((i) => ({
            productId: i.productId,
            addOnIds: i.addOnIds,
            quantity: i.quantity,
          }))
        );
        if (cancelled) return;

        const nextWarnings: string[] = [];
        let changed = false;

        const refreshed = res.lines.map((srvLine, idx) => {
          const localLine = items[idx];
          if (!srvLine.isAvailable || srvLine.issues.length > 0) {
            nextWarnings.push(`${srvLine.name}: ${srvLine.issues.join(" ")}`);
          }
          if (localLine && srvLine.unitPricePaisa !== localLine.cachedUnitPricePaisa) {
            changed = true;
          }
          return {
            lineKey: localLine?.lineKey ?? buildCartLineKey(srvLine.productId, srvLine.addOns.map((a) => a.id)),
            productId: srvLine.productId,
            addOnIds: srvLine.addOns.map((a) => a.id).sort(),
            quantity: srvLine.quantity,
            cachedName: srvLine.name,
            cachedSlug: srvLine.slug,
            cachedImageUrl: srvLine.imageUrl,
            cachedUnitPricePaisa: srvLine.unitPricePaisa,
            cachedAddOns: srvLine.addOns,
          };
        });

        setWarnings(nextWarnings);
        if (changed) {
          syncItems(refreshed);
        }
      } finally {
        if (!cancelled) setValidating(false);
      }
    }

    revalidate();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHydrated]);

  if (!isHydrated) {
    return <LoadingState message="Loading your cart..." />;
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        description="Explore our fresh burgers, fries, shawarma, and paratha rolls to start an order."
        action={
          <Link
            href="/menu"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] bg-brand-yellow px-5 py-2.5 text-sm font-semibold text-brand-black hover:bg-[#f0ba18]"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Browse Menu</span>
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3 lg:items-start">
      <div className="space-y-4 lg:col-span-2">
        {warnings.length > 0 && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-[14px] border border-amber-300 bg-amber-50 p-4 text-sm text-warning"
          >
            <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">Cart notice</p>
              <ul className="mt-1 list-disc pl-4">
                {warnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {items.map((item) => {
          const addOnsSum = item.cachedAddOns.reduce((s, a) => s + a.pricePaisa, 0);
          const lineTotal = item.quantity * (item.cachedUnitPricePaisa + addOnsSum);

          return (
            <div
              key={item.lineKey}
              className="flex flex-col gap-4 rounded-[16px] border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-4">
                <img
                  src={item.cachedImageUrl || "/images/menu/burger.svg"}
                  alt={item.cachedName}
                  className="h-20 w-20 shrink-0 rounded-[12px] bg-brand-black object-cover"
                />
                <div>
                  <Link
                    href={item.cachedSlug ? `/menu/${item.cachedSlug}` : "/menu"}
                    className="font-bold text-text hover:text-brand-red"
                  >
                    {item.cachedName}
                  </Link>
                  <p className="text-xs text-muted">
                    Base: {formatPKR(item.cachedUnitPricePaisa)}
                  </p>
                  {item.cachedAddOns.length > 0 && (
                    <ul className="mt-1 space-y-0.5 text-xs text-muted">
                      {item.cachedAddOns.map((a) => (
                        <li key={a.id}>
                          + {a.name} ({formatPKR(a.pricePaisa)})
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
                <div className="inline-flex items-center rounded-[10px] border border-border bg-page">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => updateQuantity(item.lineKey, item.quantity - 1)}
                    className="flex h-9 w-9 items-center justify-center hover:bg-gray-200 rounded-l-[10px]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => updateQuantity(item.lineKey, item.quantity + 1)}
                    className="flex h-9 w-9 items-center justify-center hover:bg-gray-200 rounded-r-[10px]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <span className="min-w-[85px] text-right text-base font-extrabold text-text">
                  {formatPKR(lineTotal)}
                </span>

                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`Remove ${item.cachedName}`}
                  onClick={() => removeItem(item.lineKey)}
                  className="text-error hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary */}
      <aside className="rounded-[16px] border border-border bg-surface p-6 space-y-4">
        <h2 className="text-lg font-bold text-text">Order Summary</h2>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted">Subtotal</span>
          <span className="font-bold text-text">{formatPKR(subtotalPaisa)}</span>
        </div>
        <p className="text-xs text-muted">
          Delivery fee (if applicable) is calculated at checkout after selecting your sector.
        </p>
        {validating && (
          <p className="text-xs text-muted">Checking latest menu prices...</p>
        )}

        <div className="space-y-2.5 pt-2">
          <Link
            href={isAuthenticated ? "/checkout" : "/login?callbackUrl=/checkout"}
            className="flex min-h-[46px] w-full items-center justify-center rounded-[10px] bg-brand-yellow px-5 py-2.5 text-sm font-semibold text-brand-black hover:bg-[#f0ba18]"
          >
            {isAuthenticated ? "Proceed to Checkout" : "Sign In to Checkout"}
          </Link>
          <Link
            href="/menu"
            className="flex min-h-[42px] w-full items-center justify-center rounded-[10px] border border-border bg-surface px-5 py-2 text-sm font-medium text-text hover:bg-page"
          >
            Continue Shopping
          </Link>
        </div>
      </aside>
    </div>
  );
}
