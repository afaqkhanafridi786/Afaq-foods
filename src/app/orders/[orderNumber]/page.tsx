import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CheckCircle2, Circle } from "lucide-react";
import { OrderStatus, PaymentMethod } from "@prisma/client";
import { PageContainer } from "@/components/ui/PageContainer";
import { LoadingState } from "@/components/ui/States";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { requireUser } from "@/lib/permissions/auth";
import { getMyOrderByNumber } from "@/server/queries/orders";
import { formatPKR } from "@/lib/utils/format";
import {
  getStatusPath,
  getStatusTone,
  ORDER_STATUS_LABELS,
  ORDER_TYPE_LABELS,
} from "@/lib/orders/status";

export const metadata: Metadata = {
  title: "Order Details",
};

async function OrderDetailContent({ orderNumber }: { orderNumber: string }) {
  const user = await requireUser(`/login?callbackUrl=/orders/${orderNumber}`);
  const order = await getMyOrderByNumber(user.id, orderNumber);

  if (!order) {
    notFound();
  }

  const path = getStatusPath(order.orderType);
  const currentIdx = path.indexOf(order.status);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/orders" className="text-sm font-medium text-muted hover:text-text">
            ← Back to My Orders
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-text sm:text-3xl">
              Order {order.orderNumber}
            </h1>
            <StatusBadge tone={getStatusTone(order.status)}>
              {ORDER_STATUS_LABELS[order.status]}
            </StatusBadge>
          </div>
          <p className="mt-1 text-sm text-muted">
            Placed on{" "}
            {order.createdAt.toLocaleString("en-PK", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        </div>
      </div>

      {/* Status Timeline */}
      {order.status === OrderStatus.CANCELLED ? (
        <div className="rounded-[16px] border border-red-200 bg-red-50 p-5 text-sm text-error">
          This order was cancelled.
        </div>
      ) : (
        <div className="rounded-[16px] border border-border bg-surface p-6">
          <h2 className="mb-4 text-base font-bold text-text">Order Status</h2>
          <div className="grid gap-3 sm:grid-cols-5 lg:grid-cols-6">
            {path.map((step, idx) => {
              const reached = currentIdx >= idx;
              return (
                <div key={step} className="flex items-center gap-2 sm:flex-col sm:text-center">
                  {reached ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-success" aria-hidden="true" />
                  ) : (
                    <Circle className="h-5 w-5 shrink-0 text-gray-300" aria-hidden="true" />
                  )}
                  <span
                    className={`text-xs font-semibold ${
                      reached ? "text-text" : "text-muted"
                    }`}
                  >
                    {ORDER_STATUS_LABELS[step]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
        {/* Items */}
        <div className="rounded-[16px] border border-border bg-surface p-6 lg:col-span-2 space-y-4">
          <h2 className="text-lg font-bold text-text">Items Ordered</h2>
          <ul className="divide-y divide-border">
            {order.items.map((item) => (
              <li key={item.id} className="py-3 flex justify-between gap-4">
                <div>
                  <p className="font-semibold text-text">
                    {item.quantity}× {item.productNameSnapshot}
                  </p>
                  <p className="text-xs text-muted">
                    Unit: {formatPKR(item.unitPricePaisa)}
                  </p>
                  {item.addOns.length > 0 && (
                    <ul className="mt-1 space-y-0.5 text-xs text-muted">
                      {item.addOns.map((a) => (
                        <li key={a.id}>
                          + {a.addonNameSnapshot} ({formatPKR(a.unitPricePaisa)})
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <span className="font-bold text-text shrink-0">
                  {formatPKR(item.lineTotalPaisa)}
                </span>
              </li>
            ))}
          </ul>

          <div className="space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Subtotal</span>
              <span className="font-semibold">{formatPKR(order.subtotalPaisa)}</span>
            </div>
            {order.deliveryFeePaisa > 0 && (
              <div className="flex justify-between">
                <span className="text-muted">Delivery Fee</span>
                <span className="font-semibold">{formatPKR(order.deliveryFeePaisa)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-border pt-2 text-base font-extrabold">
              <span>Total</span>
              <span>{formatPKR(order.totalPaisa)}</span>
            </div>
          </div>
        </div>

        {/* Fulfillment & Payment */}
        <aside className="rounded-[16px] border border-border bg-surface p-6 space-y-4 text-sm">
          <h2 className="text-lg font-bold text-text">Fulfillment &amp; Payment</h2>
          <div>
            <span className="block text-xs text-muted">Order Type</span>
            <span className="font-semibold text-text">{ORDER_TYPE_LABELS[order.orderType]}</span>
          </div>
          <div>
            <span className="block text-xs text-muted">Contact</span>
            <span className="font-semibold text-text">{order.customerName}</span>
            <p className="text-muted">{order.customerPhone}</p>
          </div>
          {order.addressSnapshot && (
            <div>
              <span className="block text-xs text-muted">Delivery Address</span>
              <p className="text-text">{order.addressSnapshot}</p>
              {order.deliveryZone && (
                <p className="text-xs text-muted mt-0.5">{order.deliveryZone.name}</p>
              )}
            </div>
          )}
          {order.fulfillmentNote && (
            <div>
              <span className="block text-xs text-muted">Note</span>
              <p className="text-text">{order.fulfillmentNote}</p>
            </div>
          )}
          <div>
            <span className="block text-xs text-muted">Payment</span>
            <span className="font-semibold text-text">
              {order.paymentMethod === PaymentMethod.COD
                ? "Cash on Delivery / Counter"
                : "Online Payment (Demo — Simulated)"}
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  return (
    <PageContainer className="py-10 sm:py-12">
      <Suspense fallback={<LoadingState message="Loading order details..." />}>
        <OrderDetailContent orderNumber={orderNumber} />
      </Suspense>
    </PageContainer>
  );
}
