export type SectionInfoId =
  | "dashboard"
  | "dateRange"
  | "orders"
  | "quantity"
  | "created"
  | "pick"
  | "scan"
  | "bill"
  | "dispatch"
  | "returns"
  | "report"
  | "pipelineChart"
  | "typeChart"
  | "categoryChart"
  | "dailyChart"
  | "categoryTable"
  | "clientsTable"
  | "ordersTable";

interface SectionCopy {
  title: string;
  about: string;
  how: string[];
}

export const SECTION_INFO: Record<SectionInfoId, SectionCopy> = {
  dashboard: {
    title: "Sales & Order Dashboard",
    about: "The Sales and order report, summarised: warehouse orders, where they sit in the pipeline, and which of them have a return.",
    how: ["Every count uses the same stage rules as that report’s header.", "The date filter is the order date."],
  },
  dateRange: {
    title: "Date range",
    about: "Which warehouse orders are included.",
    how: [
      "Dates are inclusive, cannot pass today, and cannot run longer than 62 days.",
      "If the window has no orders, the page uses the latest 30 days that do and says so.",
    ],
  },
  orders: {
    title: "Orders",
    about: "Warehouse orders whose order date is inside the window.",
    how: ["One count per order, including cancelled."],
  },
  quantity: {
    title: "Quantity",
    about: "Pieces ordered.",
    how: ["Sum of single-style and multi-style line quantities."],
  },
  created: {
    title: "Created",
    about: "Orders that have not entered pick and pack.",
    how: ["Flow status is order created, or a legacy draft.", "Cancelled orders are not added here."],
  },
  pick: {
    title: "Pick & pack",
    about: "Orders in picking, packing, or barcode update.",
    how: ["Picking, picking done, barcode and qty update, or packing done."],
  },
  scan: {
    title: "Scanning",
    about: "Orders in the scanning stage.",
    how: ["Sent to scanning, scanning in progress, or scanning done."],
  },
  bill: {
    title: "Billing",
    about: "Orders sent to billing or already billed.",
    how: ["Sent to billing or billed."],
  },
  dispatch: {
    title: "Dispatch",
    about: "Orders that are ready to leave, partly sent, dispatched, ready for pickup, or delivered.",
    how: ["Ready to dispatch, ready for pickup, partial dispatch, dispatched, or delivered."],
  },
  returns: {
    title: "Returns",
    about: "Orders in this window that have at least one RTO or RTV.",
    how: ["One per order, not per return line.", "The return itself does not have to fall inside the date range."],
  },
  report: {
    title: "Sales and order report",
    about: "The only report under Reports → Sales and Order.",
    how: ["Orders, quantity, and dispatch are the same header numbers as that screen."],
  },
  pipelineChart: {
    title: "Pipeline",
    about: "How many orders sit in each stage right now.",
    how: ["Created, pick and pack, scanning, billing, and dispatch. Cancelled is its own slice when any exist.", "A stage with zero orders is left off the chart."],
  },
  typeChart: {
    title: "Orders by client type",
    about: "Quantity for Store, Trade, Departmental, and Ecom.",
    how: ["Quantity is the sum of line quantities on those orders."],
  },
  categoryChart: {
    title: "Categories",
    about: "The category stored on each order line. On current orders that value is the brand.",
    how: [
      "An order with two categories is counted in full on both.",
      "A blank category is Uncategorised.",
    ],
  },
  dailyChart: {
    title: "Orders by day",
    about: "How many orders were dated on each IST day in the window.",
    how: ["Days with no orders are left off the chart."],
  },
  categoryTable: {
    title: "Categories",
    about: "The same category split as the chart, with order count and quantity.",
    how: ["An order in two categories contributes its full quantity to each."],
  },
  clientsTable: {
    title: "Largest clients",
    about: "Up to eight clients by ordered quantity.",
    how: ["Orders is a count. Qty is the sum of that client’s line quantities."],
  },
  ordersTable: {
    title: "Recent orders",
    about: "The latest orders in the window.",
    how: ["Stage is the order’s current flow status."],
  },
};
