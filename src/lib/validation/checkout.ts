import { z } from "zod";
import { OrderType, PaymentMethod } from "@prisma/client";

export const cartLineInputSchema = z.object({
  productId: z.string().trim().min(1),
  addOnIds: z.array(z.string().trim().min(1)).default([]),
  quantity: z.coerce.number().int().min(1).max(50),
});

export const deliveryAddressInputSchema = z.object({
  line1: z.string().trim().min(4, "Street address is required.").max(160),
  line2: z.string().trim().max(160).optional().or(z.literal("")),
  sector: z.string().trim().min(2, "Sector / area is required.").max(60),
  notes: z.string().trim().max(200).optional().or(z.literal("")),
});

export const checkoutSchema = z.object({
  orderType: z.nativeEnum(OrderType),
  paymentMethod: z.nativeEnum(PaymentMethod),
  customerName: z.string().trim().min(2, "Contact name is required.").max(80),
  customerPhone: z.string().trim().min(10, "Valid phone number is required.").max(20),
  addressId: z.string().trim().optional(),
  deliveryAddress: deliveryAddressInputSchema.optional(),
  fulfillmentNote: z.string().trim().max(250).optional().or(z.literal("")),
  items: z.array(cartLineInputSchema).min(1, "Your cart is empty."),
  demoPaymentOutcome: z.enum(["SUCCESS", "FAILED"]).optional(),
});
