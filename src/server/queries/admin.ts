import { OrderStatus, UserRole } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

export async function getAdminDashboardStats() {
  const [totalOrders, pendingOrders, totalProducts, totalCustomers] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({
      where: {
        status: {
          in: [OrderStatus.PLACED, OrderStatus.CONFIRMED, OrderStatus.PREPARING, OrderStatus.READY, OrderStatus.OUT_FOR_DELIVERY],
        },
      },
    }),
    prisma.product.count(),
    prisma.user.count({ where: { role: UserRole.CUSTOMER } }),
  ]);

  return { totalOrders, pendingOrders, totalProducts, totalCustomers };
}

export async function listAdminCategories() {
  return prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      _count: { select: { products: true } },
    },
  });
}

export async function listAdminProducts() {
  return prisma.product.findMany({
    orderBy: [{ createdAt: "desc" }],
    include: {
      category: { select: { id: true, name: true } },
      addOns: { select: { addOnId: true } },
    },
  });
}

export async function listAllAddOns() {
  return prisma.addOn.findMany({
    where: { isAvailable: true },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      pricePaisa: true,
    },
  });
}

export async function listAdminCustomers() {
  return prisma.user.findMany({
    where: { role: UserRole.CUSTOMER },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      createdAt: true,
      _count: { select: { orders: true } },
    },
  });
}
