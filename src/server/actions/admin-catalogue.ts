"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireActionAdmin } from "@/lib/permissions/auth";
import { categorySchema, productSchema } from "@/lib/validation/catalogue";
import { type ActionResult } from "@/server/services/auth";

export async function createCategoryAction(input: unknown): Promise<ActionResult<{ id: string }>> {
  await requireActionAdmin();
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the category fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const created = await prisma.category.create({
      data: {
        name: parsed.data.name,
        slug: parsed.data.slug,
        description: parsed.data.description || null,
        sortOrder: parsed.data.sortOrder,
        isActive: parsed.data.isActive,
      },
      select: { id: true },
    });
    revalidatePath("/menu");
    revalidatePath("/admin/categories");
    return { ok: true, data: created };
  } catch {
    return { ok: false, error: "Category name or slug already exists." };
  }
}

export async function updateCategoryAction(id: string, input: unknown): Promise<ActionResult> {
  await requireActionAdmin();
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the category fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await prisma.category.update({
      where: { id },
      data: {
        name: parsed.data.name,
        slug: parsed.data.slug,
        description: parsed.data.description || null,
        sortOrder: parsed.data.sortOrder,
        isActive: parsed.data.isActive,
      },
    });
    revalidatePath("/menu");
    revalidatePath("/admin/categories");
    return { ok: true, data: undefined };
  } catch {
    return { ok: false, error: "Could not update category. Check that name/slug are unique." };
  }
}

export async function toggleCategoryActiveAction(id: string, nextActive: boolean): Promise<ActionResult> {
  await requireActionAdmin();
  if (!nextActive) {
    const activeProducts = await prisma.product.count({
      where: { categoryId: id, isAvailable: true },
    });
    if (activeProducts > 0) {
      return {
        ok: false,
        error: "Deactivate or reassign available products in this category first.",
      };
    }
  }

  await prisma.category.update({
    where: { id },
    data: { isActive: nextActive },
  });
  revalidatePath("/menu");
  revalidatePath("/admin/categories");
  return { ok: true, data: undefined };
}

export async function createProductAction(input: unknown): Promise<ActionResult<{ id: string }>> {
  await requireActionAdmin();
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the product fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const created = await prisma.product.create({
      data: {
        categoryId: parsed.data.categoryId,
        name: parsed.data.name,
        slug: parsed.data.slug,
        description: parsed.data.description,
        pricePaisa: parsed.data.pricePaisa,
        imageUrl: parsed.data.imageUrl,
        isAvailable: parsed.data.isAvailable,
        isFeatured: parsed.data.isFeatured,
        addOns: {
          create: parsed.data.addOnIds.map((addOnId) => ({ addOnId })),
        },
      },
      select: { id: true },
    });
    revalidatePath("/menu");
    revalidatePath("/");
    revalidatePath("/admin/products");
    return { ok: true, data: created };
  } catch {
    return { ok: false, error: "Could not create product. Ensure slug is unique." };
  }
}

export async function updateProductAction(id: string, input: unknown): Promise<ActionResult> {
  await requireActionAdmin();
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the product fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
        data: {
          categoryId: parsed.data.categoryId,
          name: parsed.data.name,
          slug: parsed.data.slug,
          description: parsed.data.description,
          pricePaisa: parsed.data.pricePaisa,
          imageUrl: parsed.data.imageUrl,
          isAvailable: parsed.data.isAvailable,
          isFeatured: parsed.data.isFeatured,
        },
      });

      await tx.productAddOn.deleteMany({ where: { productId: id } });
      if (parsed.data.addOnIds.length > 0) {
        await tx.productAddOn.createMany({
          data: parsed.data.addOnIds.map((addOnId) => ({
            productId: id,
            addOnId,
          })),
        });
      }
    });

    revalidatePath("/menu");
    revalidatePath(`/menu/${parsed.data.slug}`);
    revalidatePath("/");
    revalidatePath("/admin/products");
    return { ok: true, data: undefined };
  } catch {
    return { ok: false, error: "Could not update product." };
  }
}

export async function toggleProductAvailabilityAction(
  id: string,
  nextAvailable: boolean
): Promise<ActionResult> {
  await requireActionAdmin();
  const product = await prisma.product.update({
    where: { id },
    data: { isAvailable: nextAvailable },
    select: { slug: true },
  });
  revalidatePath("/menu");
  revalidatePath(`/menu/${product.slug}`);
  revalidatePath("/");
  revalidatePath("/admin/products");
  return { ok: true, data: undefined };
}
