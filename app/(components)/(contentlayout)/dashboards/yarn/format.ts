export {
  daySpan,
  formatAxisDate,
  istToday,
  MAX_RANGE_DAYS,
  monthStart,
  shiftIsoDate,
} from "../production/dates";

/**
 * Formats kilograms with Indian grouping.
 * @param value Kilograms
 */
export function formatKg(value: number): string {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(value || 0);
}

/**
 * Turns a snake_case status or transaction type into words.
 * @param value Raw enum
 */
export function labelize(value: string): string {
  return value.replace(/_/g, " ");
}
