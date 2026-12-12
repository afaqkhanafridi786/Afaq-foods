import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PaymentMethod } from "@prisma/client";
import { getAdminOrderByNumber } from "@/server/queries/orders";
import { formatPKR } from "@/lib/utils/format";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  getStatusTone,
  ORDER_STATUS_LABELS,
  ORDER_TYPE_LABELS,
} from "@/lib/orders/status";
import { OrderStatusControl } from "@/components/admin/OrderStatusControl";

export const metadata: Metadata = {
  title: "Admin Order Details",
};

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const order = await getAdminOrderByNumber(orderNumber);
  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/orders" className="text-sm font-medium text-muted hover:text-text">
          ← Back to Orders
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-text sm:text-3xl">
            {order.orderNumber}
          </h1>
          <StatusBadge tone={getStatusTone(order.status)}>
            {ORDER_STATUS_LABELS[order.status]}
          </StatusBadge>
        </div>
      </div>

      <div className="rounded-[16px] border border-border bg-surface p-5 space-y-3">
        <h2 className="text-base font-bold text-text">Update Order Status</h2>
        <OrderStatusControl
          orderId={order.id}
          orderType={order.orderType}
          currentStatus={order.status}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-[16px] border border-border bg-surface p-6 lg:col-span-2 space-y-4">
          <h2 className="text-lg font-bold text-text">Items</h2>
          <ul className="divide-y divide-border">
            {order.items.map((item) => (
              <li key={item.id} className="py-3 flex justify-between gap-4">
                <div>
                  <p className="font-semibold text-text">
                    {item.quantity}× {item.productNameSnapshot}
                  </p>
                  {item.addOns.length > 0 && (
                    <ul className="mt-1 text-xs text-muted">
                      {item.addOns.map((a) => (
                        <li key={a.id}>
                          + {a.addonNameSnapshot} ({formatPKR(a.unitPricePaisa)})
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <span className="font-bold text-text">{formatPKR(item.lineTotalPaisa)}</span>
              </li>
            ))}
          </ul>
          <div className="space-y-1.5 border-t border-border pt-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Subtotal</span>
              <span>{formatPKR(order.subtotalPaisa)}</span>
            </div>
            {order.deliveryFeePaisa > 0 && (
              <div className="flex justify-between">
                <span className="text-muted">Delivery Fee</span>
                <span>{formatPKR(order.deliveryFeePaisa)}</span>
              </div>
            )}
            <div className="flex justify-between font-extrabold text-base pt-1">
              <span>Total</span>
              <span>{formatPKR(order.totalPaisa)}</span>
            </div>
          </div>
        </div>

        <aside className="rounded-[16px] border border-border bg-surface p-6 space-y-3 text-sm">
          <h2 className="text-lg font-bold text-text">Fulfillment</h2>
          <p>
            <span className="text-muted">Type:</span>{" "}
            <strong>{ORDER_TYPE_LABELS[order.orderType]}</strong>
          </p>
          <p>
            <span className="text-muted">Customer:</span>{" "}
            <strong>{order.customerName}</strong> ({order.customerPhone})
          </p>
          <p className="text-xs text-muted">Account: {order.user.email}</p>
          {order.addressSnapshot && (
            <div>
              <span className="text-muted block">Address:</span>
              <p className="text-text">{order.addressSnapshot}</p>
            </div>
          )}
          {order.fulfillmentNote && (
            <div>
              <span className="text-muted block">Note:</span>
              <p className="text-text">{order.fulfillmentNote}</p>
            </div>
          )}
          <p>
            <span className="text-muted">Payment:</span>{" "}
            <strong>
              {order.paymentMethod === PaymentMethod.COD
                ? "COD"
                : `Online Demo (${order.paymentStatus})`}
            </strong>
          </p>
        </aside>
      </div>
    </div>
  );
}
