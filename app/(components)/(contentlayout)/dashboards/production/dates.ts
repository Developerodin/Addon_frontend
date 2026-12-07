/** Inclusive window the summary API will accept. */
export const MAX_RANGE_DAYS = 62;

/**
 * Today's calendar date in Asia/Kolkata, as YYYY-MM-DD.
 */
export function istToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

/**
 * Shifts a YYYY-MM-DD key by a number of calendar days.
 * @param iso Start date
 * @param days Negative moves backward
 */
export function shiftIsoDate(iso: string, days: number): string {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/**
 * First day of the month that contains `iso`.
 * @param iso YYYY-MM-DD
 */
export function monthStart(iso: string): string {
  return `${iso.slice(0, 8)}01`;
}

/**
 * Inclusive day count. Returns 0 when either side is not a date.
 * @param from YYYY-MM-DD
 * @param to YYYY-MM-DD
 */
export function daySpan(from: string, to: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) return 0;
  const [fy, fm, fd] = from.split("-").map(Number);
  const [ty, tm, td] = to.split("-").map(Number);
  return Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(fy, fm - 1, fd)) / 86400000) + 1;
}

/**
 * Formats a pair count for KPI cards.
 * @param value Raw quantity
 */
export function formatQty(value: number): string {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Math.round(value || 0));
}

/**
 * Formats YYYY-MM-DD as M/D for chart axes.
 * @param iso Date key
 */
export function formatAxisDate(iso: string): string {
  if (!iso || !iso.includes("-")) return iso;
  const [, month, day] = iso.split("-");
  return `${Number(month)}/${Number(day)}`;
}
