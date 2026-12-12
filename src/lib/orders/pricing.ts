export interface DeliveryZoneCandidate {
  id: string;
  name: string;
  sectorList: string;
  feePaisa: number;
  isActive: boolean;
}

export function calculateLineTotalPaisa(
  unitPricePaisa: number,
  addOnPricesPaisa: number[],
  quantity: number
): number {
  const safeQty = Math.max(1, Math.round(quantity));
  const addOnsSum = addOnPricesPaisa.reduce((sum, price) => sum + price, 0);
  return safeQty * (unitPricePaisa + addOnsSum);
}

export function calculateSubtotalPaisa(lineTotalsPaisa: number[]): number {
  return lineTotalsPaisa.reduce((sum, line) => sum + line, 0);
}

export function calculateOrderTotalPaisa(
  subtotalPaisa: number,
  deliveryFeePaisa: number
): number {
  return subtotalPaisa + deliveryFeePaisa;
}

export function normalizeSector(sector: string): string {
  return sector.trim().toLowerCase().replace(/\s+/g, " ");
}

export function matchDeliveryZone(
  sector: string,
  zones: DeliveryZoneCandidate[]
): DeliveryZoneCandidate | null {
  const target = normalizeSector(sector);
  if (!target) return null;

  for (const zone of zones) {
    if (!zone.isActive) continue;
    const sectors = zone.sectorList
      .split(",")
      .map((s) => normalizeSector(s))
      .filter(Boolean);

    if (sectors.some((s) => s === target || target.includes(s))) {
      return zone;
    }
  }

  return null;
}
