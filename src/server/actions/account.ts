"use server";

import { revalidatePath } from "next/cache";
import { requireActionUser } from "@/lib/permissions/auth";
import {
  createAddressService,
  deleteAddressService,
  updateAddressService,
  updateProfileService,
  type ActionResult,
} from "@/server/services/auth";

export async function updateProfileAction(input: {
  name: string;
  phone?: string;
}): Promise<ActionResult> {
  const user = await requireActionUser();
  const res = await updateProfileService(user.id, input);
  if (res.ok) {
    revalidatePath("/account");
    revalidatePath("/account/profile");
  }
  return res;
}

export async function createAddressAction(input: {
  label: string;
  line1: string;
  line2?: string;
  sector: string;
  city?: string;
  notes?: string;
  isDefault?: boolean;
}): Promise<ActionResult<{ id: string }>> {
  const user = await requireActionUser();
  const res = await createAddressService(user.id, input);
  if (res.ok) {
    revalidatePath("/account");
    revalidatePath("/account/addresses");
    revalidatePath("/checkout");
  }
  return res;
}

export async function updateAddressAction(
  addressId: string,
  input: {
    label: string;
    line1: string;
    line2?: string;
    sector: string;
    city?: string;
    notes?: string;
    isDefault?: boolean;
  }
): Promise<ActionResult> {
  const user = await requireActionUser();
  const res = await updateAddressService(user.id, addressId, input);
  if (res.ok) {
    revalidatePath("/account");
    revalidatePath("/account/addresses");
    revalidatePath("/checkout");
  }
  return res;
}

export async function deleteAddressAction(addressId: string): Promise<ActionResult> {
  const user = await requireActionUser();
  const res = await deleteAddressService(user.id, addressId);
  if (res.ok) {
    revalidatePath("/account");
    revalidatePath("/account/addresses");
    revalidatePath("/checkout");
  }
  return res;
}
