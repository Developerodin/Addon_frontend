/** Explains one dashboard block: what it is, then the exact calculation. */
export interface SectionInfoContent {
  title: string;
  about: string;
  how: string[];
}

export const SECTION_INFO = {
  dashboard: {
    title: "Production Dashboard",
    about: "One page of the seven Reports → Production screens. Cards and charts use the same sources as those reports. They do not rebuild every row.",
    how: [
      "Live numbers (order status, knit pending, needles, machines, warehouse, vendor) ignore the date range.",
      "The date range changes three things: orders opened, daily output, and the backlog trend.",
      "Dates are Asia/Kolkata calendar days. The window is inclusive and cannot be longer than 62 days.",
    ],
  },
  dateRange: {
    title: "Date range",
    about: "Picks the IST days used for output, orders opened, and the backlog trend. Everything else on the page is a live snapshot.",
    how: [
      "From and To are inclusive. To cannot be after today.",
      "7 days is today and the six days before it. 30 days is today and the 29 days before it. This month is the 1st through today.",
      "Orders opened counts production orders whose createdAt falls inside those IST days.",
      "Output sums the daily production summary for those days only, and never a future day.",
      "Backlog trend uses the backlog report’s daily pending total inside the window. Backlog now is today’s row, so it is 0 when today is outside the window.",
    ],
  },
  openOrders: {
    title: "Open orders",
    about: "How many production orders are still open on the Order Tracker. This does not change with the date range.",
    how: [
      "Count every production order whose status is not Completed and not Cancelled.",
      "Pending, In Progress, On Hold, and Short Close all count as open.",
      "The hint under the number is the full tracker, including completed and cancelled orders.",
    ],
  },
  openedInRange: {
    title: "Opened in range",
    about: "How many production orders were created inside the selected dates.",
    how: [
      "Count orders whose createdAt is on or after IST midnight of From, and before IST midnight of the day after To.",
      "Status does not matter. A completed order still counts if it was created in the window.",
    ],
  },
  knitPending: {
    title: "Knit pending",
    about: "Knitting the factory still owes. This is the same pending figure as Production order summary.",
    how: [
      "Knit pending = on machine + unplanned.",
      "On machine: the article has at least one live queue row (Pending or In Progress) and still has knitting remaining.",
      "Unplanned: the article is on an order, was never queued on a machine, and still has knitting remaining.",
      "Short close, closed on machine (Completed or Cancelled), and On Hold are not in this number. They are shown separately on the knit split chart.",
    ],
  },
  onMachine: {
    title: "On machine",
    about: "Knitting remaining that is already sitting on a live machine queue. Same total as Needle Wise Planning.",
    how: [
      "Take each article listed on a production order.",
      "If any of its queue rows is Pending or In Progress, its remaining knitting qty goes here.",
      "The needle hint is how many distinct needles hold that qty.",
    ],
  },
  needsPlanning: {
    title: "Needs planning",
    about: "Knitting remaining that has no machine yet. This is the work Advanced Planning and Needle Wise still need to place.",
    how: [
      "An article is unplanned when it is listed on an order and has no machine-queue row at all.",
      "The card is the remaining pairs. The hint is how many of those articles have remaining qty above zero.",
    ],
  },
  outputInRange: {
    title: "Output in range",
    about: "Pairs the daily production summary counts inside the selected dates.",
    how: [
      "Non-QC floors: quantity transferred out that IST day. Upstream M2 repair transfers are excluded.",
      "QC floors (Checking, Secondary Checking, Final Checking): M1, the good-quality qty booked that day.",
      "Defects: M2, M3, and M4 booked that day, added on top.",
      "The total is the sum of those cells from From through To, stopping at today. The hint is today’s cell only.",
      "A zero month means the daily report has no transfer or quality logs for those days.",
    ],
  },
  backlogNow: {
    title: "Backlog now",
    about: "Pairs still pending on the floors today, from the Backlog report.",
    how: [
      "Each floor’s pending is received minus transferred. Today uses the live floor balance.",
      "The card is the sum of every floor on today’s row.",
      "Upcoming is pairs sitting in active production containers that the next floor has not accepted yet. That figure is today only.",
      "If the date range does not include today, this card is 0.",
    ],
  },
  warehouse: {
    title: "Warehouse",
    about: "Pairs on hand in warehouse inventory.",
    how: [
      "Sum of WarehouseInventory.totalQuantity.",
      "This is raw on-hand qty. The Core Report SAP column only keeps stock it can match to a catalog factory code, so the two numbers can differ.",
    ],
  },
  orderTracker: {
    title: "Order Tracker",
    about: "The order list: how many orders exist, how many are still open, and how many were created in the date range.",
    how: [
      "Orders is every production order.",
      "Open excludes Completed and Cancelled.",
      "Opened in range uses createdAt inside the selected IST days.",
    ],
  },
  orderSummary: {
    title: "Production order summary",
    about: "Where the knitting balance sits. These three numbers are the report’s pending columns, not a new formula.",
    how: [
      "Knit pending = on machine + unplanned.",
      "On machine is remaining qty on a live queue (Pending or In Progress).",
      "Unplanned is remaining qty with no machine queue row.",
    ],
  },
  dailySummary: {
    title: "Daily production summary",
    about: "Output booked inside the selected dates, split into good floor/M1 output and defects.",
    how: [
      "Output = floor transfers + M1 + M2/M3/M4, for days inside the range up to today.",
      "M1 is good quality booked on Checking, Secondary Checking, and Final Checking.",
      "Defects are M2, M3, and M4 ledger entries.",
    ],
  },
  advancedPlanning: {
    title: "Advanced Planning",
    about: "The knitting machine queues: how many machines have a plan, how many lines are queued, and how many are running.",
    how: [
      "Only active machine assignments are counted.",
      "A queue line is a Pending or In Progress item that has a priority. Completed, On Hold, Short Close, and Cancelled lines are left out, same as the planning table.",
      "Machines queued is how many machines have at least one such line.",
      "Running is the lines whose status is In Progress.",
    ],
  },
  needleWise: {
    title: "Needle Wise Planning",
    about: "On-machine knitting split by the needle the machine is set to, plus articles that still have no machine.",
    how: [
      "On machine is the same remaining qty as the order summary on-machine column.",
      "Needles is how many distinct needles hold that qty.",
      "Unplanned articles is the count of articles with remaining qty and no queue row.",
    ],
  },
  backlogReport: {
    title: "Backlog report",
    about: "Floor pending from the backlog matrix: where it stands today, what is still in containers, and the heaviest day in the range.",
    how: [
      "Pending now is the sum of today’s floor balances (received minus transferred).",
      "Upcoming is active production containers not yet accepted, today only.",
      "Peak day is the date inside the selected range with the highest pending total.",
    ],
  },
  coreReport: {
    title: "Core Report",
    about: "Stock and open vendor supply. Warehouse is on-hand. The other two match the Core Report footer.",
    how: [
      "Warehouse is the sum of inventory on-hand. The Core Report SAP column only counts stock matched to a factory code.",
      "Inward pending is vendor inward still Pending or On Hold: QuantityFromFactory minus receivedQuantity.",
      "Vendor pending is open purchase orders: ordered minus received. Closed PO statuses are excluded.",
    ],
  },
  dailyOutput: {
    title: "Daily output",
    about: "Each day in the range, stacked the same way the daily production summary is built.",
    how: [
      "Floor output: pairs transferred out of a non-QC floor that IST day.",
      "M1: good quality booked on a QC floor that day.",
      "M2 / M3 / M4: defect qty booked that day.",
      "Future days are left out. Repair transfers that move upstream are not counted as output.",
    ],
  },
  backlogTrend: {
    title: "Backlog trend",
    about: "Pending pairs at the end of each day in the range.",
    how: [
      "Pending is the backlog report total for that date: sum of every floor.",
      "Upcoming is drawn only on today. Other days stay at 0.",
      "A tall early day is the backlog matrix itself, not a second calculation.",
    ],
  },
  orderStatus: {
    title: "Order status",
    about: "Live mix of every production order by status. The date range does not filter this.",
    how: [
      "One slice per status: Pending, In Progress, Completed, On Hold, Short Close, Cancelled.",
      "The value is the count of orders, not pairs.",
    ],
  },
  orderPriority: {
    title: "Order priority",
    about: "Live mix of every production order by priority. The date range does not filter this.",
    how: [
      "One slice per priority: Urgent, High, Medium, Low.",
      "The value is the count of orders, not pairs.",
    ],
  },
  knitSplit: {
    title: "Knit pending split",
    about: "Every knitting balance, including the ones that are not pending work.",
    how: [
      "On machine + Unplanned are the only slices that make up Knit pending.",
      "Short close: the queue was short-closed and the leftover is reported as hold.",
      "Closed on machine: the machine marked the row Completed or Cancelled.",
      "On hold: the only queue rows are On Hold.",
      "Qty is remaining knitting pairs, using the same bucket rules as the order summary.",
    ],
  },
  corePosition: {
    title: "Core position",
    about: "Four stock and supply buckets. Do not add the slices together.",
    how: [
      "Warehouse is inventory on-hand.",
      "Inward pending is vendor inward not yet confirmed.",
      "Vendor pending is open PO balance (ordered minus received).",
      "In transit is the part of that vendor balance sitting on POs marked in transit. It is already inside Vendor pending.",
    ],
  },
  backlogByFloor: {
    title: "Backlog by floor",
    about: "Today’s pending and upcoming, one bar per floor.",
    how: [
      "Pending is that floor’s live balance: received minus transferred.",
      "Upcoming is pairs in active containers headed to that floor and not accepted yet.",
      "Upcoming is today only. Long floor names are shortened on the axis.",
    ],
  },
  needleChart: {
    title: "Needle-wise on machine",
    about: "On-machine knitting pairs grouped by the needle on the machine assignment.",
    how: [
      "An article’s remaining qty is added to the live needle on its queue.",
      "The chart shows the 10 largest needles. Anything past that is rolled into Other.",
    ],
  },
  machineStatus: {
    title: "Machine status",
    about: "The machine catalog, not the queue. A machine can be Active and still have an empty plan.",
    how: [
      "Count machines by status: Active, Idle, Under Maintenance.",
      "Queue depth is on the Advanced Planning card, not on this donut.",
    ],
  },
  vendorPending: {
    title: "Vendor PO pending",
    about: "Open vendor purchase-order balance by vendor. Same source as the Core Report vendor columns.",
    how: [
      "For each open PO line, pending = ordered minus received. Closed statuses are excluded.",
      "The chart shows the 6 largest vendors. The rest are rolled into Other.",
    ],
  },
  outputTable: {
    title: "Output by row",
    about: "The biggest lines from the daily production summary inside the selected dates.",
    how: [
      "Each row is a floor, an M1 line, or an M2/M3/M4 line, using the report’s own labels.",
      "Pairs is that row summed from From through To, up to today.",
      "Only the top 8 rows are listed.",
    ],
  },
  backlogTable: {
    title: "Backlog by floor",
    about: "The same today-row as the floor chart, with the full floor names.",
    how: [
      "Pending is received minus transferred on that floor, live for today.",
      "Upcoming is unaccepted container qty for that floor, today only.",
      "If today is outside the date range, the pending column is 0.",
    ],
  },
  unplannedTable: {
    title: "Needs planning",
    about: "The largest articles that still have knitting remaining and no machine.",
    how: [
      "An article qualifies when it is listed on an order, has no queue row, and remaining qty is above zero.",
      "The table keeps the top 8 by remaining qty.",
      "Qty is knitting remaining, not the original planned quantity.",
    ],
  },
} as const satisfies Record<string, SectionInfoContent>;

/** Key of one explained section. */
export type SectionInfoId = keyof typeof SECTION_INFO;
