import Link from "next/link";
import type { Metadata } from "next";
import { OrderStatus } from "@prisma/client";
import { listAdminOrders } from "@/server/queries/orders";
import { formatPKR } from "@/lib/utils/format";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/States";
import {
  getStatusTone,
  ORDER_STATUS_LABELS,
  ORDER_TYPE_LABELS,
} from "@/lib/orders/status";

export const metadata: Metadata = {
  title: "Admin Orders",
};

const statuses: OrderStatus[] = [
  OrderStatus.PLACED,
  OrderStatus.CONFIRMED,
  OrderStatus.PREPARING,
  OrderStatus.READY,
  OrderStatus.OUT_FOR_DELIVERY,
  OrderStatus.COMPLETED,
  OrderStatus.CANCELLED,
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const params = await searchParams;
  const activeStatus = statuses.includes(params.status as OrderStatus)
    ? (params.status as OrderStatus)
    : undefined;

  const orders = await listAdminOrders(activeStatus);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-text sm:text-3xl">Orders</h1>

      <div className="flex flex-wrap gap-2">
        <Link
          href="/admin/orders"
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
            !activeStatus
              ? "bg-brand-black text-brand-yellow"
              : "border border-border bg-surface text-text hover:bg-page"
          }`}
        >
          All
        </Link>
        {statuses.map((st) => (
          <Link
            key={st}
            href={`/admin/orders?status=${st}`}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
              activeStatus === st
                ? "bg-brand-black text-brand-yellow"
                : "border border-border bg-surface text-text hover:bg-page"
            }`}
          >
            {ORDER_STATUS_LABELS[st]}
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <EmptyState title="No orders found" description="No orders match the selected filter." />
      ) : (
        <div className="overflow-x-auto rounded-[16px] border border-border bg-surface">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b border-border bg-page text-xs font-semibold uppercase text-muted">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="px-4 py-3 font-bold text-text">{order.orderNumber}</td>
                  <td className="px-4 py-3">
                    <span className="block font-medium text-text">{order.customerName}</span>
                    <span className="text-xs text-muted">{order.customerPhone}</span>
                  </td>
                  <td className="px-4 py-3 text-muted">{ORDER_TYPE_LABELS[order.orderType]}</td>
                  <td className="px-4 py-3 font-semibold text-text">
                    {formatPKR(order.totalPaisa)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge tone={getStatusTone(order.status)}>
                      {ORDER_STATUS_LABELS[order.status]}
                    </StatusBadge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/orders/${order.orderNumber}`}
                      className="font-semibold text-brand-red hover:underline"
                    >
                      Manage →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
