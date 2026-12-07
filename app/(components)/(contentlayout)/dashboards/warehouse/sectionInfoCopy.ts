export type SectionInfoId =
  | "dashboard"
  | "dateRange"
  | "onHand"
  | "available"
  | "blocked"
  | "inwardReceived"
  | "gap"
  | "orders"
  | "fulfilled"
  | "returns"
  | "stockReport"
  | "inwardReport"
  | "fulfilmentReport"
  | "returnReport"
  | "stockChart"
  | "stylesChart"
  | "sourceChart"
  | "dailyChart"
  | "bucketChart"
  | "typeChart"
  | "reasonChart"
  | "stylesTable"
  | "statusTable"
  | "clientsTable"
  | "returnsTable";

interface SectionCopy {
  title: string;
  about: string;
  how: string[];
}

export const SECTION_INFO: Record<SectionInfoId, SectionCopy> = {
  dashboard: {
    title: "Warehouse Dashboard",
    about: "Summaries of the four Reports → Warehouse screens: stock, inward, order fulfilment, and returns.",
    how: [
      "Each number is summed the same way as that report’s footer.",
      "Stock is the live snapshot and does not change with the date range.",
      "Inward uses received date. Fulfilment uses the order date. Returns use created date.",
    ],
  },
  dateRange: {
    title: "Date range",
    about: "The window for inward, fulfilment, and returns. Stock stays current.",
    how: [
      "Dates are inclusive and cannot run past today or longer than 62 days.",
      "If a report has no rows in the window, that report alone uses its latest 30 days and the page says so.",
    ],
  },
  onHand: {
    title: "On hand",
    about: "Total pieces sitting in warehouse stock right now.",
    how: ["Sum of total quantity on every stock row.", "Blocked pieces are included. Damaged pieces are not."],
  },
  available: {
    title: "Available",
    about: "Pieces that can still be picked.",
    how: ["Available = total − blocked on each style, then summed.", "This is the available column on Warehouse stock."],
  },
  blocked: {
    title: "Blocked",
    about: "Pieces reserved and not free to pick.",
    how: ["Sum of blocked quantity. It is already inside on hand, so do not add it again."],
  },
  inwardReceived: {
    title: "Received",
    about: "Quantity accepted on inward lines in the window.",
    how: ["Sum of received quantity where received date is inside the window.", "Production and vendor sources are both included."],
  },
  gap: {
    title: "Inward gap",
    about: "Factory quantity that has not been received yet on those lines.",
    how: ["Gap = factory quantity − received quantity.", "Same subtraction as the Inward report footer."],
  },
  orders: {
    title: "Orders",
    about: "Warehouse orders whose order date is inside the window.",
    how: ["One count per order.", "Quantity is the sum of single-style and multi-style line quantities."],
  },
  fulfilled: {
    title: "Fulfilled",
    about: "Orders that have left the pending pipeline.",
    how: [
      "Fulfilled means dispatched, partial dispatch, ready for pickup, or delivered.",
      "Cancelled is its own bucket. Everything else is pending.",
      "The stage is the order’s flow status, or the old coarse status when flow status is missing.",
    ],
  },
  returns: {
    title: "Returns",
    about: "RTO and RTV documents created in the window.",
    how: ["A return with no created date is left out, same as the Return report.", "RTO is a count of documents, not pieces."],
  },
  stockReport: {
    title: "Warehouse stock",
    about: "Live inventory by style. The date range does not change this card.",
    how: ["Styles is the number of stock rows.", "Total, blocked, and available are the report footer sums."],
  },
  inwardReport: {
    title: "Inward report",
    about: "Received lines from production and vendor.",
    how: ["Filtered on received date.", "Gap is factory quantity minus received quantity."],
  },
  fulfilmentReport: {
    title: "Order fulfilment",
    about: "Warehouse orders by pipeline stage.",
    how: ["Filtered on the order date.", "Fulfilled, pending, and cancelled use the same buckets as the report tiles."],
  },
  returnReport: {
    title: "Return report",
    about: "RTO and RTV against invoices.",
    how: ["Filtered on created date.", "Invoice qty and scanned qty are summed across the return’s lines."],
  },
  stockChart: {
    title: "Where the stock is",
    about: "Available and blocked pieces. Damaged shows only when it is above zero.",
    how: ["Available and blocked are the live stock sums.", "Damaged is tracked separately and is not part of on hand."],
  },
  stylesChart: {
    title: "Largest styles",
    about: "The eight styles with the highest total quantity. This list is the table under the charts, not a second copy.",
    how: [
      "Sorted by total quantity.",
      "Style, product, factory, and brand come from the stock row.",
      "Blocked is included in the total.",
    ],
  },
  sourceChart: {
    title: "Inward by source",
    about: "Received quantity split between production and vendor.",
    how: ["Each slice is the received quantity for that source inside the inward window."],
  },
  dailyChart: {
    title: "Received by day",
    about: "Received quantity on each IST day that had an inward line.",
    how: ["Days with no receipts are left off the chart.", "The day is the received timestamp in Asia/Kolkata."],
  },
  bucketChart: {
    title: "Fulfilment mix",
    about: "Orders split into pending, fulfilled, and cancelled.",
    how: ["Same three buckets as the Order fulfilment report tiles."],
  },
  typeChart: {
    title: "Orders by client type",
    about: "Ordered quantity for Store, Trade, Departmental, and Ecom.",
    how: ["Quantity is the sum of line quantities on orders in the fulfilment window."],
  },
  reasonChart: {
    title: "Return reasons",
    about: "How many returns were raised for each reason.",
    how: ["One count per return document, not per scanned piece."],
  },
  stylesTable: {
    title: "Largest styles",
    about: "The eight styles with the most pieces on hand, with the product and brand from that stock row.",
    how: [
      "Sorted by total quantity.",
      "Style code, product, factory, and brand are stored on the stock document.",
      "Total, blocked, and available are the same columns as Warehouse stock.",
    ],
  },
  statusTable: {
    title: "Inward by status",
    about: "Pending, accepted, rejected, and on hold inside the inward window.",
    how: ["Gap on each row is that status’s factory quantity minus its received quantity."],
  },
  clientsTable: {
    title: "Largest clients",
    about: "Up to eight clients by ordered quantity.",
    how: ["Orders is a count. Qty is the sum of that client’s line quantities."],
  },
  returnsTable: {
    title: "Recent returns",
    about: "The latest returns in the returns window.",
    how: ["Invoice qty and scanned qty are summed across that return’s lines."],
  },
};
