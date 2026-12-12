import { prisma } from "@/lib/db/prisma";

export async function getActiveCategories() {
  return prisma.category.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
    },
  });
}

export async function getAvailableProducts(categorySlug?: string, search?: string) {
  return prisma.product.findMany({
    where: {
      category: { isActive: true, ...(categorySlug ? { slug: categorySlug } : {}) },
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { description: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: [{ isAvailable: "desc" }, { isFeatured: "desc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      pricePaisa: true,
      imageUrl: true,
      isAvailable: true,
      isFeatured: true,
      category: {
        select: {
          name: true,
          slug: true,
        },
      },
    },
  });
}

export async function getFeaturedProducts() {
  return prisma.product.findMany({
    where: {
      isAvailable: true,
      isFeatured: true,
      category: { isActive: true },
    },
    take: 4,
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      pricePaisa: true,
      imageUrl: true,
      isAvailable: true,
      category: {
        select: { name: true, slug: true },
      },
    },
  });
}

export async function getProductBySlug(slug: string) {
  return prisma.product.findUnique({
    where: { slug },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      pricePaisa: true,
      imageUrl: true,
      isAvailable: true,
      category: {
        select: {
          id: true,
          name: true,
          slug: true,
          isActive: true,
        },
      },
      addOns: {
        where: {
          addOn: { isAvailable: true },
        },
        select: {
          addOn: {
            select: {
              id: true,
              name: true,
              description: true,
              pricePaisa: true,
            },
          },
        },
      },
    },
  });
}
