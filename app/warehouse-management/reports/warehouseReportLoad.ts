const PAGE_LIMIT = 200;
const MAX_PAGES = 40;

interface Page<T> {
  results?: T[];
  totalPages?: number;
}

/**
 * Local calendar date as `YYYY-MM-DD`.
 * @param date - Source date
 */
export function localIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/**
 * Local date `days` before today.
 * @param days - How far back
 */
export function daysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return localIsoDate(date);
}

/**
 * Default report start: 30 days before today.
 */
export function defaultFromDate(): string {
  return daysAgo(30);
}

/**
 * Inclusive day bound for API date filters.
 * @param iso - `YYYY-MM-DD`
 * @param end - True for end of day
 */
export function dayBound(iso: string, end: boolean): string {
  return end ? `${iso}T23:59:59.999` : `${iso}T00:00:00.000`;
}

/**
 * True when an ISO timestamp falls inside an inclusive local date range.
 * @param stamp - Source timestamp
 * @param from - Inclusive start `YYYY-MM-DD`
 * @param to - Inclusive end `YYYY-MM-DD`
 */
export function stampInRange(stamp: string | undefined, from: string, to: string): boolean {
  if (!from && !to) return true;
  if (!stamp) return false;
  const day = stamp.slice(0, 10);
  if (from && day < from) return false;
  if (to && day > to) return false;
  return true;
}

/**
 * Walks a paginated WHMS list until the last page or the safety cap.
 * @param load - Page loader. Page numbers start at 1.
 */
export async function collectWhmsPages<T>(
  load: (page: number) => Promise<Page<T>>,
): Promise<{ rows: T[]; truncated: boolean }> {
  const rows: T[] = [];
  let page = 1;
  let totalPages = 1;
  while (page <= totalPages && page <= MAX_PAGES) {
    const response = await load(page);
    rows.push(...(response.results ?? []));
    totalPages = response.totalPages || 1;
    page += 1;
  }
  return { rows, truncated: totalPages > MAX_PAGES };
}

/** Page size used by `collectWhmsPages` callers. */
export const WHMS_REPORT_PAGE_LIMIT = PAGE_LIMIT;
