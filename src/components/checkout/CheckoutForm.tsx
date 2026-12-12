"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { OrderType, PaymentMethod } from "@prisma/client";
import { Bike, Store, UtensilsCrossed, Info } from "lucide-react";
import { useCart } from "@/components/cart/CartContext";
import { createOrderAction, getDeliveryQuoteAction } from "@/server/actions/checkout";
import { formatPKR } from "@/lib/utils/format";
import { Button } from "@/components/ui/Button";
import { EmptyState, LoadingState } from "@/components/ui/States";
import { type SavedAddress } from "@/components/account/AddressManager";

interface CheckoutFormProps {
  defaultName: string;
  defaultPhone: string;
  savedAddresses: SavedAddress[];
}

export function CheckoutForm({
  defaultName,
  defaultPhone,
  savedAddresses,
}: CheckoutFormProps) {
  const router = useRouter();
  const { items, subtotalPaisa, isHydrated, clearCart } = useCart();

  const [orderType, setOrderType] = useState<OrderType>(OrderType.DELIVERY);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.COD);
  const [customerName, setCustomerName] = useState(defaultName);
  const [customerPhone, setCustomerPhone] = useState(defaultPhone);
  const [fulfillmentNote, setFulfillmentNote] = useState("");

  const defaultAddr = savedAddresses.find((a) => a.isDefault) || savedAddresses[0];
  const [useNewAddress, setUseNewAddress] = useState(savedAddresses.length === 0);
  const [selectedAddressId, setSelectedAddressId] = useState(defaultAddr?.id || "");
  const [newLine1, setNewLine1] = useState("");
  const [newLine2, setNewLine2] = useState("");
  const [newSector, setNewSector] = useState("");
  const [newNotes, setNewNotes] = useState("");

  const [deliveryQuote, setDeliveryQuote] = useState<{
    eligible: boolean;
    zoneName?: string;
    feePaisa: number;
    message?: string;
  }>({ eligible: false, feePaisa: 0 });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeSector = useNewAddress
    ? newSector
    : savedAddresses.find((a) => a.id === selectedAddressId)?.sector || "";

  useEffect(() => {
    if (orderType !== OrderType.DELIVERY || !activeSector.trim()) {
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const quote = await getDeliveryQuoteAction(activeSector);
        if (!cancelled) {
          if (quote.eligible) {
            setDeliveryQuote({
              eligible: true,
              zoneName: quote.zoneName,
              feePaisa: quote.feePaisa,
            });
          } else {
            setDeliveryQuote({
              eligible: false,
              feePaisa: 0,
              message: quote.message,
            });
          }
        }
      } catch {
        // Ignore transient quote errors
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [orderType, activeSector]);

  const effectiveQuote =
    orderType !== OrderType.DELIVERY
      ? { eligible: true, feePaisa: 0 }
      : !activeSector.trim()
        ? { eligible: false, feePaisa: 0 }
        : deliveryQuote;

  if (!isHydrated) {
    return <LoadingState message="Preparing checkout..." />;
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        description="Add items from the menu before checking out."
        action={
          <Link
            href="/menu"
            className="inline-flex min-h-[44px] items-center rounded-[10px] bg-brand-yellow px-5 py-2.5 text-sm font-semibold text-brand-black"
          >
            Browse Menu
          </Link>
        }
      />
    );
  }

  const deliveryFeePaisa = orderType === OrderType.DELIVERY ? effectiveQuote.feePaisa : 0;
  const totalPaisa = subtotalPaisa + deliveryFeePaisa;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (orderType === OrderType.DELIVERY && !effectiveQuote.eligible) {
      setError(effectiveQuote.message || "Please provide an eligible Islamabad delivery sector.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        orderType,
        paymentMethod,
        customerName,
        customerPhone,
        fulfillmentNote,
        addressId: orderType === OrderType.DELIVERY && !useNewAddress ? selectedAddressId : undefined,
        deliveryAddress:
          orderType === OrderType.DELIVERY && useNewAddress
            ? {
                line1: newLine1,
                line2: newLine2,
                sector: newSector,
                notes: newNotes,
              }
            : undefined,
        items: items.map((i) => ({
          productId: i.productId,
          addOnIds: i.addOnIds,
          quantity: i.quantity,
        })),
        demoPaymentOutcome: paymentMethod === PaymentMethod.ONLINE_DEMO ? ("SUCCESS" as const) : undefined,
      };

      const res = await createOrderAction(payload);
      if (!res.ok) {
        setError(res.error);
        return;
      }

      clearCart();
      router.push(`/orders/${res.data.orderNumber}`);
    } catch {
      setError("Could not submit order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const orderTypes = [
    { value: OrderType.DELIVERY, label: "Home Delivery", icon: Bike },
    { value: OrderType.TAKEAWAY, label: "Takeaway", icon: Store },
    { value: OrderType.DINE_IN, label: "Dine-in", icon: UtensilsCrossed },
  ];

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-3 lg:items-start">
      <div className="space-y-6 lg:col-span-2">
        {error && (
          <div role="alert" className="rounded-[12px] border border-red-200 bg-red-50 p-4 text-sm text-error">
            {error}
          </div>
        )}

        {/* 1. Order Type Selector */}
        <section className="rounded-[16px] border border-border bg-surface p-6 space-y-4">
          <h2 className="text-lg font-bold text-text">1. Choose Order Type</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {orderTypes.map((type) => {
              const Icon = type.icon;
              const selected = orderType === type.value;
              return (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setOrderType(type.value)}
                  className={`flex min-h-[64px] flex-col items-center justify-center gap-1.5 rounded-[12px] border p-3 text-sm font-semibold transition-colors cursor-pointer ${
                    selected
                      ? "border-brand-black bg-brand-black text-brand-yellow"
                      : "border-border bg-page text-text hover:bg-gray-100"
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  <span>{type.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Contact & Fulfillment Details */}
        <section className="rounded-[16px] border border-border bg-surface p-6 space-y-4">
          <h2 className="text-lg font-bold text-text">2. Contact &amp; Fulfillment Details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="chk-name" className="mb-1 block text-sm font-medium text-text">
                Full Name
              </label>
              <input
                id="chk-name"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full min-h-[42px] rounded-[8px] border border-border px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="chk-phone" className="mb-1 block text-sm font-medium text-text">
                Contact Phone
              </label>
              <input
                id="chk-phone"
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="0300-1234567"
                className="w-full min-h-[42px] rounded-[8px] border border-border px-3 py-2 text-sm"
              />
            </div>
          </div>

          {orderType === OrderType.DELIVERY && (
            <div className="space-y-4 border-t border-border pt-4">
              {savedAddresses.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-text">Delivery Address</span>
                  <button
                    type="button"
                    onClick={() => setUseNewAddress((prev) => !prev)}
                    className="text-xs font-semibold text-brand-red hover:underline"
                  >
                    {useNewAddress ? "Use a saved address" : "+ Enter a different address"}
                  </button>
                </div>
              )}

              {!useNewAddress && savedAddresses.length > 0 ? (
                <div className="space-y-2">
                  {savedAddresses.map((addr) => (
                    <label
                      key={addr.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-[10px] border p-3 ${
                        selectedAddressId === addr.id
                          ? "border-brand-red bg-red-50/40"
                          : "border-border bg-page"
                      }`}
                    >
                      <input
                        type="radio"
                        name="savedAddress"
                        checked={selectedAddressId === addr.id}
                        onChange={() => setSelectedAddressId(addr.id)}
                        className="mt-1 accent-brand-red"
                      />
                      <div className="text-sm">
                        <span className="font-semibold text-text">{addr.label}</span>
                        <p className="text-muted">
                          {addr.line1}, {addr.sector}, {addr.city}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-text">
                        Street / House / Flat
                      </label>
                      <input
                        required
                        value={newLine1}
                        onChange={(e) => setNewLine1(e.target.value)}
                        placeholder="House 12, Street 4"
                        className="w-full min-h-[42px] rounded-[8px] border border-border px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-text">
                        Sector (Islamabad)
                      </label>
                      <input
                        required
                        value={newSector}
                        onChange={(e) => setNewSector(e.target.value)}
                        placeholder="e.g. F-8, G-10, I-8"
                        className="w-full min-h-[42px] rounded-[8px] border border-border px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      value={newLine2}
                      onChange={(e) => setNewLine2(e.target.value)}
                      placeholder="Landmark (optional)"
                      className="w-full min-h-[42px] rounded-[8px] border border-border px-3 py-2 text-sm"
                    />
                    <input
                      value={newNotes}
                      onChange={(e) => setNewNotes(e.target.value)}
                      placeholder="Delivery note (optional)"
                      className="w-full min-h-[42px] rounded-[8px] border border-border px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              )}

              {activeSector.trim() && (
                <div
                  className={`rounded-[10px] border px-3.5 py-2.5 text-xs ${
                    effectiveQuote.eligible
                      ? "border-green-200 bg-green-50 text-success"
                      : "border-red-200 bg-red-50 text-error"
                  }`}
                >
                  {effectiveQuote.eligible
                    ? `${effectiveQuote.zoneName} — Delivery fee: ${formatPKR(effectiveQuote.feePaisa)}`
                    : effectiveQuote.message}
                </div>
              )}
            </div>
          )}

          {orderType === OrderType.TAKEAWAY && (
            <div className="rounded-[10px] border border-border bg-page p-3.5 text-sm text-muted">
              Pickup order from Afaq Foods. Your order status will update to <strong>Ready</strong> when packed for collection.
            </div>
          )}

          {orderType === OrderType.DINE_IN && (
            <div className="space-y-3 border-t border-border pt-4">
              <p className="text-sm text-muted">
                Dine-in order — please share any optional seating or preparation note below.
              </p>
              <input
                value={fulfillmentNote}
                onChange={(e) => setFulfillmentNote(e.target.value)}
                placeholder="Optional dine-in note (e.g. dining with 2 friends)"
                className="w-full min-h-[42px] rounded-[8px] border border-border px-3 py-2 text-sm"
              />
            </div>
          )}
        </section>

        {/* 3. Payment Method */}
        <section className="rounded-[16px] border border-border bg-surface p-6 space-y-4">
          <h2 className="text-lg font-bold text-text">3. Payment Method</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-[12px] border p-4 ${
                paymentMethod === PaymentMethod.COD
                  ? "border-brand-red bg-red-50/40"
                  : "border-border bg-page"
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                checked={paymentMethod === PaymentMethod.COD}
                onChange={() => setPaymentMethod(PaymentMethod.COD)}
                className="mt-1 accent-brand-red"
              />
              <div>
                <span className="block text-sm font-bold text-text">Cash on Delivery / Counter</span>
                <span className="text-xs text-muted">Pay in cash when receiving your order.</span>
              </div>
            </label>

            <label
              className={`flex cursor-pointer items-start gap-3 rounded-[12px] border p-4 ${
                paymentMethod === PaymentMethod.ONLINE_DEMO
                  ? "border-brand-red bg-red-50/40"
                  : "border-border bg-page"
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                checked={paymentMethod === PaymentMethod.ONLINE_DEMO}
                onChange={() => setPaymentMethod(PaymentMethod.ONLINE_DEMO)}
                className="mt-1 accent-brand-red"
              />
              <div>
                <span className="block text-sm font-bold text-text">Online Payment (Demo)</span>
                <span className="text-xs text-muted">Simulated demo flow only.</span>
              </div>
            </label>
          </div>

          {paymentMethod === PaymentMethod.ONLINE_DEMO && (
            <div className="flex items-start gap-2.5 rounded-[10px] border border-amber-300 bg-amber-50 p-3.5 text-xs text-warning">
              <Info className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong>Demo only — no money will be charged.</strong> No card numbers, CVVs, or wallet credentials are requested or stored.
              </span>
            </div>
          )}
        </section>
      </div>

      {/* Order Summary Sidebar */}
      <aside className="rounded-[16px] border border-border bg-surface p-6 space-y-4">
        <h2 className="text-lg font-bold text-text">Order Summary</h2>
        <ul className="divide-y divide-border text-sm">
          {items.map((item) => {
            const addOnsSum = item.cachedAddOns.reduce((s, a) => s + a.pricePaisa, 0);
            const lineTotal = item.quantity * (item.cachedUnitPricePaisa + addOnsSum);
            return (
              <li key={item.lineKey} className="py-2.5 flex justify-between gap-3">
                <div>
                  <span className="font-semibold text-text">
                    {item.quantity}× {item.cachedName}
                  </span>
                  {item.cachedAddOns.length > 0 && (
                    <p className="text-xs text-muted">
                      {item.cachedAddOns.map((a) => a.name).join(", ")}
                    </p>
                  )}
                </div>
                <span className="font-semibold text-text shrink-0">
                  {formatPKR(lineTotal)}
                </span>
              </li>
            );
          })}
        </ul>

        <div className="space-y-2 border-t border-border pt-3 text-sm">
          <div className="flex justify-between">
            <span className="text-muted">Subtotal</span>
            <span className="font-semibold text-text">{formatPKR(subtotalPaisa)}</span>
          </div>
          {orderType === OrderType.DELIVERY && (
            <div className="flex justify-between">
              <span className="text-muted">Delivery Fee</span>
              <span className="font-semibold text-text">
                {effectiveQuote.eligible ? formatPKR(deliveryFeePaisa) : "—"}
              </span>
            </div>
          )}
          <div className="flex justify-between border-t border-border pt-2 text-base font-extrabold text-text">
            <span>Total</span>
            <span>{formatPKR(totalPaisa)}</span>
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          isLoading={submitting}
          loadingText="Placing order..."
          disabled={orderType === OrderType.DELIVERY && !effectiveQuote.eligible}
          className="w-full"
        >
          Place Order
        </Button>
      </aside>
    </form>
  );
}
