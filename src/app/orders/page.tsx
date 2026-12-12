import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { PageContainer } from "@/components/ui/PageContainer";
import { EmptyState, LoadingState } from "@/components/ui/States";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { requireUser } from "@/lib/permissions/auth";
import { getMyOrders } from "@/server/queries/orders";
import { formatPKR } from "@/lib/utils/format";
import {
  getStatusTone,
  ORDER_STATUS_LABELS,
  ORDER_TYPE_LABELS,
} from "@/lib/orders/status";

export const metadata: Metadata = {
  title: "My Orders",
};

async function MyOrdersContent() {
  const user = await requireUser("/login?callbackUrl=/orders");
  const orders = await getMyOrders(user.id);

  if (orders.length === 0) {
    return (
      <EmptyState
        title="No orders yet"
        description="Once you place an order, you can track its status and view receipts here."
        action={
          <Link
            href="/menu"
            className="inline-flex min-h-[44px] items-center rounded-[10px] bg-brand-yellow px-5 py-2.5 text-sm font-semibold text-brand-black"
          >
            Explore Menu
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <Link
          key={order.id}
          href={`/orders/${order.orderNumber}`}
          className="flex flex-col gap-4 rounded-[16px] border border-border bg-surface p-5 transition-shadow hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-heading text-base font-bold text-text">
                {order.orderNumber}
              </span>
              <StatusBadge tone={getStatusTone(order.status)}>
                {ORDER_STATUS_LABELS[order.status]}
              </StatusBadge>
            </div>
            <p className="text-xs text-muted">
              {ORDER_TYPE_LABELS[order.orderType]} • {order._count.items} item(s) •{" "}
              {order.createdAt.toLocaleString("en-PK", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </p>
          </div>

          <div className="flex items-center justify-between gap-4 sm:justify-end">
            <span className="text-lg font-extrabold text-text">
              {formatPKR(order.totalPaisa)}
            </span>
            <span className="text-sm font-semibold text-brand-red">View Details →</span>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default function MyOrdersPage() {
  return (
    <PageContainer className="py-10 sm:py-12">
      <h1 className="mb-8 text-3xl font-bold text-text sm:text-4xl">My Orders</h1>
      <Suspense fallback={<LoadingState message="Loading your orders..." />}>
        <MyOrdersContent />
      </Suspense>
    </PageContainer>
  );
}
