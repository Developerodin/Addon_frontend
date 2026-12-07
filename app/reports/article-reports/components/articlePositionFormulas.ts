import type { ColumnFormula, ColumnFormulaIdentity } from "@/shared/components/production/formulaTypes";

export type ArticlePositionColumnKey =
  | "warehouse"
  | "qcPending"
  | "productionStock"
  | "inTransit"
  | "vendorPending"
  | "orders"
  | "orderQty"
  | "pipeline";

export interface ArticlePositionColumnFormula extends ColumnFormula {
  key: ArticlePositionColumnKey;
}

/** Pipeline identity pinned under every column formula. */
export const ARTICLE_POSITION_IDENTITY: ColumnFormulaIdentity = {
  formula: "Total pipeline = Warehouse stock + QC pending + Production stock + In transit + vendor PO pending",
  example: "216 + 40 + 120 + 30 + 80 = 486",
};

const EXAMPLE = [
  "Warehouse stock 216 · QC pending 40 · production stock 120",
  "In transit 30 · vendor PO pending 80",
];

/** Column formulas, keyed for the formula drawer. */
export const ARTICLE_POSITION_FORMULAS: Record<ArticlePositionColumnKey, ArticlePositionColumnFormula> = {
  warehouse: {
    key: "warehouse",
    title: "Warehouse stock",
    formula: "WarehouseInventory.totalQuantity",
    meaning: "Finished goods already in the warehouse for this factory code.",
    fields: ["WarehouseInventory.totalQuantity"],
    example: { given: EXAMPLE, result: "216" },
  },
  qcPending: {
    key: "qcPending",
    title: "QC pending",
    formula: "checking.remaining + secondaryChecking.remaining + finalChecking.remaining",
    meaning: "Pairs still on the checking floors. This is not warehouse stock.",
    fields: ["floorQuantities.checking.remaining", "floorQuantities.secondaryChecking.remaining", "floorQuantities.finalChecking.remaining"],
    example: { given: ["Checking 15", "Secondary checking 10", "Final checking 15"], result: "40" },
  },
  productionStock: {
    key: "productionStock",
    title: "Production stock",
    formula: "knitting + linking + washing + boarding + silicon + branding + re-boarding remaining",
    meaning: "Pairs still on production floors. QC floors are left out so this does not double-count QC pending.",
    fields: [
      "floorQuantities.knitting.remaining",
      "floorQuantities.linking.remaining",
      "floorQuantities.washing.remaining",
      "floorQuantities.boarding.remaining",
      "floorQuantities.silicon.remaining",
      "floorQuantities.branding.remaining",
      "floorQuantities.reBoarding.remaining",
    ],
    example: { given: ["Knitting 50", "Linking 20", "Washing 20", "Boarding 30"], result: "120" },
  },
  inTransit: {
    key: "inTransit",
    title: "In transit",
    formula: "Vendor PO pending qty where current status is in transit",
    meaning: "Ordered minus received on vendor purchase orders that are currently in transit.",
    fields: ["VendorPurchaseOrder.ordered", "VendorPurchaseOrder.received", "currentStatus = in_transit"],
    example: { given: ["PO ordered 100, received 70, status in transit"], result: "30" },
    caveat: "Draft, goods received, and rejected purchase orders are excluded.",
  },
  vendorPending: {
    key: "vendorPending",
    title: "Vendor PO pending",
    formula: "ordered − received, one column per vendor",
    meaning: "Open quantity on that vendor’s purchase orders. The column name is the vendor, for example FRAM CREATIONS LLP or New Horizon Knits. It is not a production order and not warehouse stock.",
    fields: ["ordered", "received", "vendorName"],
    example: { given: ["FRAM CREATIONS LLP ordered 100, received 20"], result: "80 under that vendor’s column" },
    caveat: "Draft, goods received, and rejected purchase orders are excluded. A vendor appears only when some quantity is still open.",
  },
  orders: {
    key: "orders",
    title: "Production orders",
    formula: "Count of production orders that are not completed, cancelled, or short closed",
    meaning: "How many open factory production orders include this factory code. Click the cell for order number, status, and planned quantity.",
    fields: ["ProductionOrder.status", "ProductionOrder.articles"],
    example: { given: ["Order PO-104 In Progress", "Order PO-118 Pending"], result: "2" },
  },
  orderQty: {
    key: "orderQty",
    title: "Production order qty",
    formula: "Sum of planned quantity on those open production orders",
    meaning: "Planned pairs on open production orders. Floor remaining is already counted in production stock, so this qty is not added again into the pipeline.",
    fields: ["Article.plannedQuantity"],
    example: { given: ["PO-104 planned 400", "PO-118 planned 250"], result: "650" },
  },
  pipeline: {
    key: "pipeline",
    title: "Total pipeline",
    formula: "Warehouse stock + QC pending + Production stock + In transit + vendor PO pending",
    meaning: "Everything already in the warehouse, on a floor, in transit, or still open on a vendor purchase order.",
    fields: ["warehouseStock", "qcPending", "productionStock", "inTransit", "vendorPending"],
    example: { given: EXAMPLE, result: "216 + 40 + 120 + 30 + 80 = 486" },
  },
};
