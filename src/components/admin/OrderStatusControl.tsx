"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { OrderStatus, OrderType } from "@prisma/client";
import { Button } from "@/components/ui/Button";
import { getAllowedNextStatuses, ORDER_STATUS_LABELS } from "@/lib/orders/status";
import { updateOrderStatusAction } from "@/server/actions/admin-orders";

export function OrderStatusControl({
  orderId,
  orderType,
  currentStatus,
}: {
  orderId: string;
  orderType: OrderType;
  currentStatus: OrderStatus;
}) {
  const router = useRouter();
  const nextOptions = getAllowedNextStatuses(orderType, currentStatus);
  const [selected, setSelected] = useState<OrderStatus | "">(nextOptions[0] ?? "");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (nextOptions.length === 0) {
    return (
      <p className="text-xs text-muted">
        Order is in terminal state ({ORDER_STATUS_LABELS[currentStatus]}).
      </p>
    );
  }

  async function handleUpdate() {
    if (!selected) return;
    setError(null);
    setPending(true);
    try {
      const res = await updateOrderStatusAction(orderId, selected);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-3">
      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-error">
          {error}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={selected}
          onChange={(e) => setSelected(e.target.value as OrderStatus)}
          className="min-h-[42px] rounded-[8px] border border-border bg-surface px-3 py-2 text-sm"
        >
          {nextOptions.map((status) => (
            <option key={status} value={status}>
              {ORDER_STATUS_LABELS[status]}
            </option>
          ))}
        </select>
        <Button size="sm" isLoading={pending} loadingText="Updating..." onClick={handleUpdate}>
          Update Status
        </Button>
      </div>
    </div>
  );
}
