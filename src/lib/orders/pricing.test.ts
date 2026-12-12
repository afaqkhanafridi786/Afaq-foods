import { describe, expect, it } from "vitest";
import {
  calculateLineTotalPaisa,
  calculateOrderTotalPaisa,
  calculateSubtotalPaisa,
  matchDeliveryZone,
} from "./pricing";

describe("pricing calculations", () => {
  it("calculates line total with quantity and add-ons in integer paisa", () => {
    // 48000 (Rs. 480) + 8000 (Rs. 80) + 5000 (Rs. 50) = 61000 * 2 = 122000
    expect(calculateLineTotalPaisa(48000, [8000, 5000], 2)).toBe(122000);
    expect(calculateLineTotalPaisa(32000, [], 3)).toBe(96000);
  });

  it("calculates subtotal and order total", () => {
    const subtotal = calculateSubtotalPaisa([122000, 96000]);
    expect(subtotal).toBe(218000);
    expect(calculateOrderTotalPaisa(subtotal, 10000)).toBe(228000);
  });

  it("matches valid delivery zones case-insensitively and rejects out-of-zone", () => {
    const zones = [
      { id: "z1", name: "Zone A", sectorList: "F-6, F-7, F-8", feePaisa: 10000, isActive: true },
      { id: "z2", name: "Zone B", sectorList: "G-10, G-11", feePaisa: 15000, isActive: false },
    ];

    expect(matchDeliveryZone("f-8", zones)?.id).toBe("z1");
    expect(matchDeliveryZone("Sector F-7", zones)?.id).toBe("z1");
    expect(matchDeliveryZone("G-10", zones)).toBeNull(); // inactive zone
    expect(matchDeliveryZone("Unknown Sector", zones)).toBeNull();
  });
});
