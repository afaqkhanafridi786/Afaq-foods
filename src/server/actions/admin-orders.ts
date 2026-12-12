"use server";

import { revalidatePath } from "next/cache";
import { OrderStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireActionAdmin } from "@/lib/permissions/auth";
import { isValidStatusTransition } from "@/lib/orders/status";
import { type ActionResult } from "@/server/services/auth";

const updateStatusSchema = z.object({
  orderId: z.string().trim().min(1),
  nextStatus: z.nativeEnum(OrderStatus),
});

export async function updateOrderStatusService(
  orderId: string,
  nextStatus: OrderStatus
): Promise<ActionResult<{ orderNumber: string }>> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { id: true, orderNumber: true, orderType: true, status: true },
  });

  if (!order) {
    return { ok: false, error: "Order not found." };
  }

  if (!isValidStatusTransition(order.orderType, order.status, nextStatus)) {
    return {
      ok: false,
      error: `Cannot transition ${order.orderType} order from ${order.status} to ${nextStatus}.`,
    };
  }

  await prisma.order.update({
    where: { id: orderId },
    data: { status: nextStatus },
  });

  return { ok: true, data: { orderNumber: order.orderNumber } };
}

export async function updateOrderStatusAction(
  orderId: string,
  nextStatus: OrderStatus
): Promise<ActionResult<{ orderNumber: string }>> {
  await requireActionAdmin();
  const parsed = updateStatusSchema.safeParse({ orderId, nextStatus });
  if (!parsed.success) {
    return { ok: false, error: "Invalid order status update request." };
  }

  const res = await updateOrderStatusService(parsed.data.orderId, parsed.data.nextStatus);
  if (res.ok) {
    revalidatePath("/orders");
    revalidatePath(`/orders/${res.data.orderNumber}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${res.data.orderNumber}`);
  }
  return res;
}
