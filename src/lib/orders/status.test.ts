import { describe, expect, it } from "vitest";
import { OrderStatus, OrderType } from "@prisma/client";
import { getAllowedNextStatuses, isValidStatusTransition } from "./status";

describe("order status state machine", () => {
  it("allows valid delivery progression including OUT_FOR_DELIVERY", () => {
    expect(
      isValidStatusTransition(OrderType.DELIVERY, OrderStatus.PLACED, OrderStatus.CONFIRMED)
    ).toBe(true);
    expect(
      isValidStatusTransition(OrderType.DELIVERY, OrderStatus.READY, OrderStatus.OUT_FOR_DELIVERY)
    ).toBe(true);
    expect(
      isValidStatusTransition(OrderType.DELIVERY, OrderStatus.OUT_FOR_DELIVERY, OrderStatus.COMPLETED)
    ).toBe(true);
  });

  it("blocks OUT_FOR_DELIVERY on takeaway and dine-in", () => {
    expect(
      isValidStatusTransition(OrderType.TAKEAWAY, OrderStatus.READY, OrderStatus.OUT_FOR_DELIVERY)
    ).toBe(false);
    expect(
      isValidStatusTransition(OrderType.DINE_IN, OrderStatus.READY, OrderStatus.COMPLETED)
    ).toBe(true);
  });

  it("blocks arbitrary jumps and terminal transitions", () => {
    expect(
      isValidStatusTransition(OrderType.DELIVERY, OrderStatus.PLACED, OrderStatus.COMPLETED)
    ).toBe(false);
    expect(getAllowedNextStatuses(OrderType.DELIVERY, OrderStatus.COMPLETED)).toEqual([]);
    expect(getAllowedNextStatuses(OrderType.TAKEAWAY, OrderStatus.CANCELLED)).toEqual([]);
  });
});
