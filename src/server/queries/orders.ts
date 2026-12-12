import { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

export async function getMyOrders(userId: string) {
  return prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      orderNumber: true,
      orderType: true,
      status: true,
      paymentMethod: true,
      paymentStatus: true,
      totalPaisa: true,
      createdAt: true,
      _count: { select: { items: true } },
    },
  });
}

export async function getMyOrderByNumber(userId: string, orderNumber: string) {
  return prisma.order.findFirst({
    where: {
      orderNumber,
      userId,
    },
    include: {
      deliveryZone: { select: { name: true } },
      items: {
        include: {
          addOns: true,
        },
      },
    },
  });
}

export async function listAdminOrders(statusFilter?: OrderStatus) {
  return prisma.order.findMany({
    where: statusFilter ? { status: statusFilter } : undefined,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      orderNumber: true,
      orderType: true,
      status: true,
      paymentMethod: true,
      paymentStatus: true,
      totalPaisa: true,
      customerName: true,
      customerPhone: true,
      createdAt: true,
      _count: { select: { items: true } },
    },
  });
}

export async function getAdminOrderByNumber(orderNumber: string) {
  return prisma.order.findUnique({
    where: { orderNumber },
    include: {
      user: { select: { id: true, name: true, email: true } },
      deliveryZone: { select: { name: true } },
      items: {
        include: {
          addOns: true,
        },
      },
    },
  });
}
