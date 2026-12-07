export type SectionInfoId =
  | "dashboard"
  | "pipeline"
  | "warehouse"
  | "qc"
  | "production"
  | "transit"
  | "vendor"
  | "orders"
  | "orderQty"
  | "report"
  | "pipelineChart"
  | "vendorChart"
  | "articlesTable"
  | "floors"
  | "selected"
  | "quality";

interface SectionCopy {
  title: string;
  about: string;
  how: string[];
}

export const SECTION_INFO: Record<SectionInfoId, SectionCopy> = {
  dashboard: {
    title: "Article Dashboard",
    about: "The Article reports screen: warehouse stock, QC, production stock, in transit, vendor PO pending, and open production orders.",
    how: ["This is a live snapshot. The report has no date range.", "Every total uses the same formula as that report’s footer."],
  },
  pipeline: {
    title: "Total pipeline",
    about: "Everything already in the warehouse, on a floor, in transit, or still open on a vendor purchase order.",
    how: ["Warehouse stock + QC pending + production stock + in transit + vendor PO pending.", "Open production-order quantity is not added again."],
  },
  warehouse: {
    title: "Warehouse stock",
    about: "Finished goods already in the warehouse.",
    how: ["Sum of WarehouseInventory total quantity, matched to the product."],
  },
  qc: {
    title: "QC pending",
    about: "Pairs still on the checking floors. This is not warehouse stock.",
    how: ["Checking remaining + secondary checking remaining + final checking remaining."],
  },
  production: {
    title: "Production stock",
    about: "Pairs still on production floors.",
    how: ["Knitting, linking, washing, boarding, silicon, branding, and re-boarding remaining.", "QC floors are left out so they are not counted twice."],
  },
  transit: {
    title: "In transit",
    about: "Vendor purchase orders that are currently in transit.",
    how: ["Ordered minus received, only when the purchase order status is in transit.", "Draft, goods received, and rejected purchase orders are excluded."],
  },
  vendor: {
    title: "Vendor PO pending",
    about: "Open quantity on vendor purchase orders.",
    how: ["Ordered minus received, summed across vendors.", "Draft, goods received, and rejected purchase orders are excluded."],
  },
  orders: {
    title: "Production orders",
    about: "Open factory production orders.",
    how: ["Orders that are not completed, cancelled, or short closed.", "An order is counted on each factory code it includes, the same way the report footer adds them."],
  },
  orderQty: {
    title: "Production order qty",
    about: "Planned pairs on those open production orders.",
    how: ["Sum of planned quantity.", "This is not added into the pipeline, because floor remaining is already in production stock."],
  },
  report: {
    title: "Article reports",
    about: "The only report under Reports → Article.",
    how: ["Pipeline, warehouse, and vendor pending are the same footer numbers as that screen."],
  },
  pipelineChart: {
    title: "Where the pipeline is",
    about: "The five parts that add up to total pipeline.",
    how: ["Warehouse, QC pending, production stock, in transit, and vendor PO pending.", "A part that is zero is left off the chart."],
  },
  vendorChart: {
    title: "Largest vendors",
    about: "Vendors with the most open purchase-order quantity.",
    how: ["Up to eight vendors. Ordered minus received, same as the vendor columns on the report."],
  },
  articlesTable: {
    title: "Largest pipelines",
    about: "The eight factory codes with the highest total pipeline.",
    how: ["Pipeline is warehouse + QC + production stock + in transit + vendor pending for that row.", "Pick a row to open that article’s floors.", "Design is the product name. Brand comes from its style codes."],
  },
  floors: {
    title: "Floor holding",
    about: "Pairs still sitting on each floor, in the same order as the shop: knitting through final checking, then dispatch, then the warehouse floor.",
    how: [
      "Each bar is floorQuantities for that floor, remaining, summed once per article.",
      "Order is knitting, linking, checking, washing, boarding, silicon, secondary checking, branding, re-boarding, final checking, dispatch, warehouse floor.",
      "The Warehouse KPI is finished goods already in the warehouse. The warehouse floor row is pairs still on the production warehouse floor.",
      "The Production KPI is still the Article reports footer. That footer stamps a factory’s floors onto every product that shares the code.",
    ],
  },
  selected: {
    title: "Selected article",
    about: "The factory code you picked. Floors follow the shop order, then dispatch, the warehouse floor, and the open vendor PO.",
    how: [
      "Each floor is that factory code’s remaining, shown once.",
      "Dispatch and the warehouse floor come from the production article, not from a date range.",
      "Vendor PO is ordered minus received for this product. It is not a production floor.",
    ],
  },
  quality: {
    title: "M2, M3, and M4",
    about: "The quality quantities the M2, M3, and M4 lists keep for this factory code.",
    how: [
      "Knitting stores M4 only. Checking, secondary checking, and final checking store M1, M2, M3, and M4.",
      "On hand is the sum of those floor quantities across every production article with this factory code.",
      "M3 and M4 available is on hand minus the outward total on that ledger. A dash means that floor does not track the grade.",
    ],
  },
};
