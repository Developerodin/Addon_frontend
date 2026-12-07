/** Explains one dashboard block: what it is, then the exact calculation. */
export interface SectionInfoContent {
  title: string;
  about: string;
  how: string[];
}

export const SECTION_INFO = {
  dashboard: {
    title: "Yarn Dashboard",
    about: "One page of the five Reports → Yarn screens. Cards and charts use those reports. They do not open a second copy of the full tables.",
    how: [
      "Live Inventory and Yarn Demand ignore the date range. They are the stock and the knitting queue as of now.",
      "PO Analytics uses the purchase order create date. Draft POs are left out, which is the analytics default.",
      "Yarn Analytics sums transaction net weight by type inside the dates.",
      "Yarn Stock Report needs a closing snapshot for the day before From, and for To. If today’s snapshot has not been written yet, closing stops at the latest snapshot.",
      "Dates are inclusive and the window cannot be longer than 62 days.",
    ],
  },
  dateRange: {
    title: "Date range",
    about: "The window for PO Analytics, Yarn Analytics, and the Yarn Stock Report. Live stock and yarn demand do not move with it.",
    how: [
      "From and To are inclusive. To cannot be after today. 7 days is today and the six days before it. This month is the 1st through today.",
      "PO Analytics keeps purchase orders whose create date falls in the window, excluding drafts.",
      "Yarn Analytics keeps transactions whose transaction date falls in the window.",
      "The stock report’s opening is the closing snapshot of the day before From. Its closing is the snapshot of To, or the latest snapshot when To is still today.",
      "If the selected dates have no purchase orders and no transactions, the page moves to the latest 30 days that do. Live inventory and yarn demand stay as of now.",
    ],
  },
  onHand: {
    title: "On hand",
    about: "Physical yarn on hand from Live Inventory. This does not change with the date range.",
    how: [
      "On hand = long-term kg + short-term kg + unallocated kg.",
      "Unallocated is QC-approved boxes that have no storage slot yet.",
      "Blocked kg is yarn already issued out. It is not added into on hand.",
    ],
  },
  shortTerm: {
    title: "Short term",
    about: "Yarn sitting on short-term racks right now.",
    how: [
      "Same short-term bucket as Live Inventory: cones with a short-term storage location.",
      "The hint is the cone count in that bucket.",
      "This is live. The date range does not filter it.",
    ],
  },
  demandOutstanding: {
    title: "Demand outstanding",
    about: "Yarn the knitting queue still needs. Yarn issue on those lines is not completed.",
    how: [
      "Outstanding = BOM required − yarn already issued, for queue lines that are not Completed, not On Hold, and whose yarn issue is not Completed.",
      "Issued weight is yarn_issued matched to the same order and article.",
      "The number is kilograms. The source report stores grams.",
    ],
  },
  shortOnSt: {
    title: "Short on ST",
    about: "How many yarns have more outstanding demand than short-term stock.",
    how: [
      "A yarn is short when outstanding grams is more than its short-term cone net weight.",
      "Short-term stock is the same cone total Live Inventory uses for that yarn.",
      "This is the flag Yarn Demand uses to say transfer from long-term or receive more.",
    ],
  },
  ordered: {
    title: "Ordered",
    about: "Kilograms ordered on yarn purchase orders created in the selected dates.",
    how: [
      "Same total as PO Analytics with date mode Created, drafts excluded.",
      "Ordered kg is the PO line quantity in the window.",
      "The hint is how many POs that covers.",
    ],
  },
  received: {
    title: "Received",
    about: "Accepted kilograms received against those purchase orders.",
    how: [
      "PO Analytics received-accepted kg. Rejected lots are not in this number.",
      "Rejected kg is on the PO Analytics card, not this one.",
      "The date is the PO create date, not the goods-received date.",
    ],
  },
  poOutstanding: {
    title: "PO outstanding",
    about: "Ordered kilograms on those POs that are not yet accepted as received.",
    how: [
      "PO Analytics outstanding kg: ordered minus received-accepted, for POs created in the window.",
      "This is not Yarn Demand. Demand is the knitting queue. This is the supplier order.",
    ],
  },
  issued: {
    title: "Issued",
    about: "Yarn issued out of stock during the selected dates.",
    how: [
      "Sum of transaction net weight where the type is yarn issued, yarn issued to linking, or yarn issued to sampling.",
      "That is the same issue set the Yarn Stock Report uses for Yarn issue to knitting.",
      "Returns from knitting are a different transaction and are not subtracted here.",
    ],
  },
  yarnDemand: {
    title: "Yarn Demand",
    about: "Knitting queue lines that still need yarn issued.",
    how: [
      "Outstanding, required, and issued are summed across yarns.",
      "Short on ST counts yarns whose outstanding is above short-term stock.",
      "The list is live. It does not use the date range.",
    ],
  },
  liveInventory: {
    title: "Live Inventory",
    about: "Where the yarn is sitting right now.",
    how: [
      "Long term, short term, and unallocated add up to on hand.",
      "Blocked is issued-out weight. It is counted separately and is not inside on hand.",
      "SKU count is the number of yarns in that live summary.",
    ],
  },
  stockReport: {
    title: "Yarn Stock Report",
    about: "Opening, purchases, issues, and closing for the selected dates.",
    how: [
      "Opening and closing are once per yarn catalog, from the daily closing snapshots. Summing the shade rows would count a yarn again.",
      "Purchase and purchase return come from accepted receipts and completed returns to the supplier in the window.",
      "Issue and returned-from-knitting come from transactions, shown once per yarn even when the report has several shade rows.",
    ],
  },
  poAnalytics: {
    title: "PO Analytics",
    about: "Yarn purchase orders created in the window, drafts excluded.",
    how: [
      "Ordered, received-accepted, and outstanding match the PO Analytics cards.",
      "Status counts are how many of those POs sit in each status.",
      "Suppliers are ranked by ordered kg.",
    ],
  },
  yarnAnalytics: {
    title: "Yarn Analytics",
    about: "Every yarn transaction in the window, grouped by type.",
    how: [
      "Each bar is one transaction type. Weight is transaction net weight.",
      "Issued on the KPI is only the three issue types. This card lists every type, including receipts and returns.",
      "No single yarn is picked. This is the whole warehouse.",
    ],
  },
  inventoryChart: {
    title: "Where the yarn is",
    about: "Live inventory split into the three buckets that make on hand.",
    how: [
      "Long term + short term + unallocated = on hand.",
      "Blocked is left off this chart because it is not part of on hand.",
      "The split is live, not historical.",
    ],
  },
  demandChart: {
    title: "Top yarn demand",
    about: "The yarns with the most outstanding knitting demand.",
    how: [
      "Up to 8 yarns, ranked by outstanding kg.",
      "Outstanding is BOM required minus issued, on open yarn-issue lines.",
      "The full list is on the Yarn Demand report.",
    ],
  },
  poStatus: {
    title: "PO status",
    about: "How the purchase orders created in this window are split by status.",
    how: [
      "One slice per current status. Drafts are excluded.",
      "The count is POs, not kilograms.",
      "Same status mix as PO Analytics.",
    ],
  },
  supplierChart: {
    title: "Top suppliers",
    about: "The six suppliers with the most ordered kilograms in the window.",
    how: [
      "Ordered and received-accepted are summed per supplier.",
      "Received is accepted lots only.",
      "Names longer than 18 characters are shortened on the axis.",
    ],
  },
  transactionChart: {
    title: "Movements",
    about: "Yarn transaction weight by type inside the dates.",
    how: [
      "Each bar is one transaction type from Yarn Analytics.",
      "Weight is the sum of transaction net weight.",
      "A type with no rows in the window is absent.",
    ],
  },
  stockChart: {
    title: "Stock movement",
    about: "The Yarn Stock Report totals for this window.",
    how: [
      "Opening and closing are snapshot totals, once per yarn.",
      "Purchase, purchase return, issued, and returned from knitting are the report columns added up.",
      "If the end date was pulled back to the latest snapshot, the chart uses that earlier closing day.",
    ],
  },
  demandTable: {
    title: "Yarn demand",
    about: "Largest outstanding yarns, with the short-term stock beside them.",
    how: [
      "Outstanding and short-term kg are the Yarn Demand columns, converted from grams.",
      "Short means outstanding is above short-term stock.",
      "The table keeps the top 8.",
    ],
  },
  supplierTable: {
    title: "Suppliers",
    about: "Top suppliers on PO Analytics, by ordered kg.",
    how: [
      "Up to 8 suppliers. Ordered, received, and outstanding add across that supplier’s POs in the window.",
      "Drafts are excluded.",
      "Suppliers outside the top 8 are still inside the KPI totals.",
    ],
  },
  stockTable: {
    title: "Closing by yarn",
    about: "Yarns with the highest closing snapshot inside the stock report.",
    how: [
      "Balance is the closing snapshot for that yarn, taken once. Shade rows are not added together.",
      "Purchase and issued on the row are that yarn’s report columns.",
      "The table keeps the top 8 by closing kg.",
    ],
  },
} as const satisfies Record<string, SectionInfoContent>;

/** Key of one explained section. */
export type SectionInfoId = keyof typeof SECTION_INFO;
