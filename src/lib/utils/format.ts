/**
 * Formats an integer paisa amount into a consistent PKR display string.
 * Examples:
 *   45000 -> "Rs. 450"
 *   45050 -> "Rs. 450.50"
 */
export function formatPKR(paisa: number): string {
  const safePaisa = Number.isFinite(paisa) ? Math.round(paisa) : 0;
  const isNegative = safePaisa < 0;
  const absPaisa = Math.abs(safePaisa);
  const rupees = Math.floor(absPaisa / 100);
  const remPaisa = absPaisa % 100;

  const formattedRupees = rupees.toLocaleString("en-PK");
  const suffix = remPaisa === 0 ? "" : `.${String(remPaisa).padStart(2, "0")}`;

  return `${isNegative ? "-" : ""}Rs. ${formattedRupees}${suffix}`;
}
