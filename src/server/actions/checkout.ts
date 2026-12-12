"use server";

import { revalidatePath } from "next/cache";
import { requireActionUser } from "@/lib/permissions/auth";
import {
  createOrderService,
  getDeliveryQuoteService,
  validateCartLinesService,
} from "@/server/services/checkout";

export async function validateCartAction(
  lines: { productId: string; addOnIds: string[]; quantity: number }[]
) {
  return validateCartLinesService(lines);
}

export async function getDeliveryQuoteAction(sector: string) {
  await requireActionUser();
  return getDeliveryQuoteService(sector);
}

export async function createOrderAction(input: unknown) {
  const user = await requireActionUser();
  const res = await createOrderService(user.id, input);
  if (res.ok) {
    revalidatePath("/orders");
    revalidatePath("/admin/orders");
    revalidatePath("/admin");
  }
  return res;
}
