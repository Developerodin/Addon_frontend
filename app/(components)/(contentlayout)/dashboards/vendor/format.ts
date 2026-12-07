export {
  daySpan,
  formatAxisDate,
  formatQty,
  istToday,
  MAX_RANGE_DAYS,
  monthStart,
  shiftIsoDate,
} from "../production/dates";

/**
 * Formats a rupee amount the way the vendor PO total is stored: whole rupees, Indian grouping.
 * @param value PO total
 */
export function formatInr(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(value || 0));
}
