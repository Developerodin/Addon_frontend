/**
 * Formats a quantity with Indian grouping.
 * @param value Piece count
 */
export function formatQty(value: number): string {
  const amount = Number(value) || 0;
  const fractionDigits = Number.isInteger(amount) ? 0 : 1;
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: fractionDigits,
    minimumFractionDigits: 0,
  }).format(amount);
}

/**
 * Floor group label in the holding table.
 * @param group qc, production, dispatch, warehouse, or vendor
 */
export function floorGroupLabel(group: string): string {
  if (group === "qc") return "QC";
  if (group === "dispatch") return "Dispatch";
  if (group === "warehouse") return "Warehouse";
  if (group === "vendor") return "Vendor";
  return "Production";
}

/**
 * Grade cell. Null means that floor does not track the grade.
 * @param value Quantity, or null when the floor has no such grade
 */
export function formatGrade(value: number | null): string {
  if (value == null) return "—";
  return formatQty(value);
}
