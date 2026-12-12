import { describe, expect, it } from "vitest";
import { OrderType, PaymentMethod } from "@prisma/client";
import { checkoutSchema } from "@/lib/validation/checkout";

describe("checkout validation schema", () => {
  it("accepts a valid takeaway payload", () => {
    const res = checkoutSchema.safeParse({
      orderType: OrderType.TAKEAWAY,
      paymentMethod: PaymentMethod.COD,
      customerName: "Ali Raza",
      customerPhone: "0300-1234567",
      items: [{ productId: "prod_1", addOnIds: ["addon_1"], quantity: 2 }],
    });
    expect(res.success).toBe(true);
  });

  it("rejects empty items or invalid quantity", () => {
    const emptyRes = checkoutSchema.safeParse({
      orderType: OrderType.DINE_IN,
      paymentMethod: PaymentMethod.ONLINE_DEMO,
      customerName: "Ali Raza",
      customerPhone: "0300-1234567",
      items: [],
    });
    expect(emptyRes.success).toBe(false);

    const qtyRes = checkoutSchema.safeParse({
      orderType: OrderType.DINE_IN,
      paymentMethod: PaymentMethod.COD,
      customerName: "Ali Raza",
      customerPhone: "0300-1234567",
      items: [{ productId: "prod_1", addOnIds: [], quantity: 0 }],
    });
    expect(qtyRes.success).toBe(false);
  });
});
