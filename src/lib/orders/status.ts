import { OrderStatus, OrderType } from "@prisma/client";
import { type BadgeTone } from "@/components/ui/StatusBadge";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PLACED: "Order Placed",
  CONFIRMED: "Confirmed",
  PREPARING: "Preparing in Kitchen",
  READY: "Ready",
  OUT_FOR_DELIVERY: "Out for Delivery",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export const ORDER_TYPE_LABELS: Record<OrderType, string> = {
  DELIVERY: "Home Delivery",
  TAKEAWAY: "Takeaway",
  DINE_IN: "Dine-in",
};

export function getStatusPath(orderType: OrderType): OrderStatus[] {
  if (orderType === OrderType.DELIVERY) {
    return [
      OrderStatus.PLACED,
      OrderStatus.CONFIRMED,
      OrderStatus.PREPARING,
      OrderStatus.READY,
      OrderStatus.OUT_FOR_DELIVERY,
      OrderStatus.COMPLETED,
    ];
  }

  return [
    OrderStatus.PLACED,
    OrderStatus.CONFIRMED,
    OrderStatus.PREPARING,
    OrderStatus.READY,
    OrderStatus.COMPLETED,
  ];
}

export function getAllowedNextStatuses(
  orderType: OrderType,
  currentStatus: OrderStatus
): OrderStatus[] {
  if (
    currentStatus === OrderStatus.COMPLETED ||
    currentStatus === OrderStatus.CANCELLED
  ) {
    return [];
  }

  const path = getStatusPath(orderType);
  const idx = path.indexOf(currentStatus);
  const next: OrderStatus[] = [];

  if (idx !== -1 && idx + 1 < path.length) {
    next.push(path[idx + 1]);
  }

  next.push(OrderStatus.CANCELLED);
  return next;
}

export function isValidStatusTransition(
  orderType: OrderType,
  fromStatus: OrderStatus,
  toStatus: OrderStatus
): boolean {
  return getAllowedNextStatuses(orderType, fromStatus).includes(toStatus);
}

export function getStatusTone(status: OrderStatus): BadgeTone {
  switch (status) {
    case OrderStatus.COMPLETED:
      return "success";
    case OrderStatus.CANCELLED:
      return "error";
    case OrderStatus.PLACED:
      return "brand";
    case OrderStatus.CONFIRMED:
    case OrderStatus.PREPARING:
    case OrderStatus.READY:
    case OrderStatus.OUT_FOR_DELIVERY:
      return "warning";
    default:
      return "neutral";
  }
}
