import bcrypt from "bcryptjs";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { addressSchema, profileSchema, registerSchema } from "@/lib/validation/auth";

export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

export async function registerCustomerService(input: unknown): Promise<ActionResult<{ id: string; email: string }>> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const email = parsed.data.email.toLowerCase().trim();
  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existing) {
    return {
      ok: false,
      error: "An account with this email already exists.",
      fieldErrors: { email: ["Email is already registered."] },
    };
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);

  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email,
      phone: parsed.data.phone,
      passwordHash,
      role: UserRole.CUSTOMER, // Always force CUSTOMER on public registration
    },
    select: { id: true, email: true },
  });

  return { ok: true, data: user };
}

export async function getUserAccountData(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      createdAt: true,
      addresses: {
        orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
        select: {
          id: true,
          label: true,
          line1: true,
          line2: true,
          sector: true,
          city: true,
          notes: true,
          isDefault: true,
        },
      },
    },
  });
}

export async function updateProfileService(userId: string, input: unknown): Promise<ActionResult> {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      name: parsed.data.name,
      phone: parsed.data.phone || null,
    },
  });

  return { ok: true, data: undefined };
}

export async function createAddressService(
  userId: string,
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const parsed = addressSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted address fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const created = await prisma.$transaction(async (tx) => {
    if (parsed.data.isDefault) {
      await tx.address.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
    }

    return tx.address.create({
      data: {
        userId,
        label: parsed.data.label,
        line1: parsed.data.line1,
        line2: parsed.data.line2 || null,
        sector: parsed.data.sector,
        city: parsed.data.city || "Islamabad",
        notes: parsed.data.notes || null,
        isDefault: Boolean(parsed.data.isDefault),
      },
      select: { id: true },
    });
  });

  return { ok: true, data: created };
}

export async function updateAddressService(
  userId: string,
  addressId: string,
  input: unknown
): Promise<ActionResult> {
  const parsed = addressSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted address fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const owned = await prisma.address.findFirst({
    where: { id: addressId, userId },
    select: { id: true },
  });

  if (!owned) {
    return { ok: false, error: "Address not found." };
  }

  await prisma.$transaction(async (tx) => {
    if (parsed.data.isDefault) {
      await tx.address.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
    }

    await tx.address.update({
      where: { id: addressId },
      data: {
        label: parsed.data.label,
        line1: parsed.data.line1,
        line2: parsed.data.line2 || null,
        sector: parsed.data.sector,
        city: parsed.data.city || "Islamabad",
        notes: parsed.data.notes || null,
        isDefault: Boolean(parsed.data.isDefault),
      },
    });
  });

  return { ok: true, data: undefined };
}

export async function deleteAddressService(
  userId: string,
  addressId: string
): Promise<ActionResult> {
  const deleted = await prisma.address.deleteMany({
    where: { id: addressId, userId },
  });

  if (deleted.count === 0) {
    return { ok: false, error: "Address not found." };
  }

  return { ok: true, data: undefined };
}
