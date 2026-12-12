import { describe, expect, it } from "vitest";
import { formatPKR } from "./format";

describe("formatPKR", () => {
  it("formats whole rupees without decimals", () => {
    expect(formatPKR(45000)).toBe("Rs. 450");
    expect(formatPKR(0)).toBe("Rs. 0");
    expect(formatPKR(125000)).toBe("Rs. 1,250");
  });

  it("formats paisa remainders with two decimal places", () => {
    expect(formatPKR(45050)).toBe("Rs. 450.50");
    expect(formatPKR(105)).toBe("Rs. 1.05");
  });

  it("handles negative values cleanly", () => {
    expect(formatPKR(-5000)).toBe("-Rs. 50");
  });
});
