import { OrderStatus, OrderType, PaymentMethod, PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import {
  calculateLineTotalPaisa,
  calculateOrderTotalPaisa,
  calculateSubtotalPaisa,
  matchDeliveryZone,
} from "@/lib/orders/pricing";
import { checkoutSchema } from "@/lib/validation/checkout";
import { type ActionResult } from "@/server/services/auth";

export interface CartValidationLineResult {
  productId: string;
  name: string;
  slug: string;
  imageUrl: string;
  unitPricePaisa: number;
  quantity: number;
  isAvailable: boolean;
  addOns: { id: string; name: string; pricePaisa: number }[];
  lineTotalPaisa: number;
  issues: string[];
}

export async function validateCartLinesService(
  lines: { productId: string; addOnIds: string[]; quantity: number }[]
): Promise<{
  lines: CartValidationLineResult[];
  subtotalPaisa: number;
  hasBlockingIssues: boolean;
}> {
  if (lines.length === 0) {
    return { lines: [], subtotalPaisa: 0, hasBlockingIssues: false };
  }

  const productIds = Array.from(new Set(lines.map((l) => l.productId)));
  const dbProducts = await prisma.product.findMany({
    where: { id: { in: productIds } },
    include: {
      category: { select: { isActive: true } },
      addOns: {
        include: {
          addOn: true,
        },
      },
    },
  });

  const productMap = new Map(dbProducts.map((p) => [p.id, p]));
  let hasBlockingIssues = false;

  const validatedLines: CartValidationLineResult[] = lines.map((line) => {
    const prod = productMap.get(line.productId);
    const issues: string[] = [];

    if (!prod || !prod.isAvailable || !prod.category.isActive) {
      hasBlockingIssues = true;
      issues.push("This item is currently unavailable.");
      return {
        productId: line.productId,
        name: prod?.name || "Unavailable product",
        slug: prod?.slug || "",
        imageUrl: prod?.imageUrl || "/images/menu/burger.svg",
        unitPricePaisa: prod?.pricePaisa ?? 0,
        quantity: line.quantity,
        isAvailable: false,
        addOns: [],
        lineTotalPaisa: 0,
        issues,
      };
    }

    const validAddOnMap = new Map(
      prod.addOns
        .filter((pa) => pa.addOn.isAvailable)
        .map((pa) => [pa.addOnId, pa.addOn])
    );

    const resolvedAddOns: { id: string; name: string; pricePaisa: number }[] = [];
    for (const addOnId of line.addOnIds) {
      const addOn = validAddOnMap.get(addOnId);
      if (!addOn) {
        hasBlockingIssues = true;
        issues.push("One or more selected add-ons are no longer available.");
      } else {
        resolvedAddOns.push({
          id: addOn.id,
          name: addOn.name,
          pricePaisa: addOn.pricePaisa,
        });
      }
    }

    const lineTotalPaisa = calculateLineTotalPaisa(
      prod.pricePaisa,
      resolvedAddOns.map((a) => a.pricePaisa),
      line.quantity
    );

    return {
      productId: prod.id,
      name: prod.name,
      slug: prod.slug,
      imageUrl: prod.imageUrl,
      unitPricePaisa: prod.pricePaisa,
      quantity: Math.max(1, Math.min(50, Math.round(line.quantity))),
      isAvailable: true,
      addOns: resolvedAddOns,
      lineTotalPaisa,
      issues,
    };
  });

  const subtotalPaisa = calculateSubtotalPaisa(
    validatedLines.filter((l) => l.isAvailable).map((l) => l.lineTotalPaisa)
  );

  return {
    lines: validatedLines,
    subtotalPaisa,
    hasBlockingIssues,
  };
}

export async function getDeliveryQuoteService(sector: string) {
  const zones = await prisma.deliveryZone.findMany({
    where: { isActive: true },
  });
  const matched = matchDeliveryZone(sector, zones);
  if (!matched) {
    return {
      eligible: false as const,
      message: "Delivery is not available for this sector yet (demo zones: F-6 to F-11, G-6 to G-11, E-11, I-8 to I-10, DHA, Bahria Town).",
    };
  }
  return {
    eligible: true as const,
    zoneId: matched.id,
    zoneName: matched.name,
    feePaisa: matched.feePaisa,
  };
}

function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `AF-${y}${m}${d}-${rand}`;
}

export async function createOrderService(
  userId: string,
  input: unknown
): Promise<ActionResult<{ orderNumber: string }>> {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please check your checkout details and try again.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;

  try {
    const createdOrder = await prisma.$transaction(async (tx) => {
      // 1. Resolve delivery details & fee if DELIVERY
      let deliveryZoneId: string | null = null;
      let deliveryFeePaisa = 0;
      let addressSnapshot: string | null = null;

      if (data.orderType === OrderType.DELIVERY) {
        let sector = "";
        let snapshotParts: string[] = [];

        if (data.addressId) {
          const saved = await tx.address.findFirst({
            where: { id: data.addressId, userId },
          });
          if (!saved) {
            throw new Error("INVALID_ADDRESS");
          }
          sector = saved.sector;
          snapshotParts = [
            saved.label,
            saved.line1,
            saved.line2 || "",
            `${saved.sector}, ${saved.city}`,
            saved.notes ? `Note: ${saved.notes}` : "",
          ].filter(Boolean);
        } else if (data.deliveryAddress) {
          sector = data.deliveryAddress.sector;
          snapshotParts = [
            data.deliveryAddress.line1,
            data.deliveryAddress.line2 || "",
            `${data.deliveryAddress.sector}, Islamabad`,
            data.deliveryAddress.notes ? `Note: ${data.deliveryAddress.notes}` : "",
          ].filter(Boolean);
        } else {
          throw new Error("ADDRESS_REQUIRED");
        }

        const activeZones = await tx.deliveryZone.findMany({
          where: { isActive: true },
        });
        const matchedZone = matchDeliveryZone(sector, activeZones);
        if (!matchedZone) {
          throw new Error("OUT_OF_DELIVERY_ZONE");
        }

        deliveryZoneId = matchedZone.id;
        deliveryFeePaisa = matchedZone.feePaisa;
        addressSnapshot = snapshotParts.join(" — ");
      }

      // 2. Re-read products and add-ons from DB
      const productIds = Array.from(new Set(data.items.map((i) => i.productId)));
      const dbProducts = await tx.product.findMany({
        where: { id: { in: productIds } },
        include: {
          category: { select: { isActive: true } },
          addOns: { include: { addOn: true } },
        },
      });
      const productMap = new Map(dbProducts.map((p) => [p.id, p]));

      const orderItemsCreate: {
        productId: string;
        productNameSnapshot: string;
        quantity: number;
        unitPricePaisa: number;
        lineTotalPaisa: number;
        addOns: {
          create: {
            addonNameSnapshot: string;
            unitPricePaisa: number;
            quantity: number;
          }[];
        };
      }[] = [];

      const lineTotals: number[] = [];

      for (const line of data.items) {
        const prod = productMap.get(line.productId);
        if (!prod || !prod.isAvailable || !prod.category.isActive) {
          throw new Error("PRODUCT_UNAVAILABLE");
        }

        const validAddOnMap = new Map(
          prod.addOns
            .filter((pa) => pa.addOn.isAvailable)
            .map((pa) => [pa.addOnId, pa.addOn])
        );

        const uniqueAddOnIds = Array.from(new Set(line.addOnIds));
        const selectedAddOns = uniqueAddOnIds.map((id) => {
          const addon = validAddOnMap.get(id);
          if (!addon) {
            throw new Error("ADDON_UNAVAILABLE");
          }
          return addon;
        });

        const lineTotalPaisa = calculateLineTotalPaisa(
          prod.pricePaisa,
          selectedAddOns.map((a) => a.pricePaisa),
          line.quantity
        );
        lineTotals.push(lineTotalPaisa);

        orderItemsCreate.push({
          productId: prod.id,
          productNameSnapshot: prod.name,
          quantity: line.quantity,
          unitPricePaisa: prod.pricePaisa,
          lineTotalPaisa,
          addOns: {
            create: selectedAddOns.map((a) => ({
              addonNameSnapshot: a.name,
              unitPricePaisa: a.pricePaisa,
              quantity: 1,
            })),
          },
        });
      }

      const subtotalPaisa = calculateSubtotalPaisa(lineTotals);
      const totalPaisa = calculateOrderTotalPaisa(subtotalPaisa, deliveryFeePaisa);

      const paymentStatus =
        data.paymentMethod === PaymentMethod.ONLINE_DEMO
          ? data.demoPaymentOutcome === "FAILED"
            ? PaymentStatus.DEMO_FAILED
            : PaymentStatus.DEMO_SUCCESS
          : PaymentStatus.UNPAID;

      if (paymentStatus === PaymentStatus.DEMO_FAILED) {
        throw new Error("DEMO_PAYMENT_FAILED");
      }

      return tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          userId,
          deliveryZoneId,
          orderType: data.orderType,
          status: OrderStatus.PLACED,
          paymentMethod: data.paymentMethod,
          paymentStatus,
          subtotalPaisa,
          deliveryFeePaisa,
          totalPaisa,
          customerName: data.customerName,
          customerPhone: data.customerPhone,
          addressSnapshot,
          fulfillmentNote: data.fulfillmentNote || null,
          items: {
            create: orderItemsCreate,
          },
        },
        select: { orderNumber: true },
      });
    });

    return { ok: true, data: { orderNumber: createdOrder.orderNumber } };
  } catch (err) {
    const code = err instanceof Error ? err.message : "";
    switch (code) {
      case "INVALID_ADDRESS":
        return { ok: false, error: "Selected delivery address was not found." };
      case "ADDRESS_REQUIRED":
        return { ok: false, error: "Please select or enter a delivery address." };
      case "OUT_OF_DELIVERY_ZONE":
        return { ok: false, error: "Sorry, your selected sector is outside our delivery zones." };
      case "PRODUCT_UNAVAILABLE":
        return { ok: false, error: "One or more items in your cart are no longer available. Please review your cart." };
      case "ADDON_UNAVAILABLE":
        return { ok: false, error: "One or more selected add-ons are no longer available." };
      case "DEMO_PAYMENT_FAILED":
        return { ok: false, error: "Simulated online payment failed. No order was placed and your cart was kept." };
      default:
        return { ok: false, error: "Could not place your order. Please try again." };
    }
  }
}
