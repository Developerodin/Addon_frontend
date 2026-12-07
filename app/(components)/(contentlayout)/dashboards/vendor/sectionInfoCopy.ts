/** Explains one dashboard block: what it is, then the exact calculation. */
export interface SectionInfoContent {
  title: string;
  about: string;
  how: string[];
}

export const SECTION_INFO = {
  dashboard: {
    title: "Vendor Dashboard",
    about: "One page of the two Reports → Vendor screens: Vendor daily production summary and Vendor Report. Cards and charts use those reports. They do not open a second copy of the full tables.",
    how: [
      "Daily output follows the selected IST days. Secondary Checking and Final Checking are M1 booked that day. Branding and Ready For Dispatch are quantity transferred off that floor. M2, M3, M4, and VM4 are defect quantities booked that day.",
      "Vendor Report numbers follow the purchase order create date, the same from/to filter as that report. They are not ‘booked on this day’.",
      "Do not add the daily M1 to the Vendor Report M1. One is output booked in the window. The other is quality currently sitting on the flows for those POs.",
      "Dates are inclusive and the window cannot be longer than 62 days. To cannot be after today.",
    ],
  },
  dateRange: {
    title: "Date range",
    about: "The window both reports are reduced to. Daily output uses IST calendar days. Vendor Report uses the PO create date.",
    how: [
      "From and To are inclusive. To cannot be after today. 7 days is today and the six days before it. This month is the 1st through today.",
      "Daily output sums only the vendor daily production summary cells inside those IST days. Future days are blank on that report, so they stay out.",
      "Vendor Report keeps purchase orders whose create date falls in the same from/to the report page sends. A lot is included because its PO was created in the window, not because the goods were received that day.",
      "Re-Boarding is hidden, which is the daily report’s default.",
    ],
  },
  outputInRange: {
    title: "Output in range",
    about: "All pairs booked on the vendor daily production summary inside the selected days.",
    how: [
      "Sum every visible row of Vendor daily production summary for the IST days in the window.",
      "That includes M1, defects, Branding transfers, and Ready For Dispatch. Re-Boarding is not in the default report, so it is not in this total.",
      "The hint is today’s column. It is 0 when today is outside the window, or when that day has no logs.",
    ],
  },
  m1Booked: {
    title: "M1 booked",
    about: "Good-quality pairs booked on vendor Secondary Checking and Final Checking during the selected days.",
    how: [
      "Secondary Checking row = M1 booked that IST day.",
      "Final Checking row = M1 booked that IST day.",
      "M1 is logged from the day the vendor quantity log shipped. Earlier days stay 0 even if defects exist. M2, M3, and M4 are not in this number.",
    ],
  },
  defectsBooked: {
    title: "Defects booked",
    about: "Defect pairs booked on the vendor daily summary during the selected days.",
    how: [
      "Secondary Checking: M2, M3, and VM4 booked that day.",
      "Final Checking: M2, M3, and M4 booked that day.",
      "M2, M3, and M4 come from the vendor defect ledgers. VM4 comes from the vendor quantity log.",
    ],
  },
  readyForDispatch: {
    title: "Ready for dispatch",
    about: "Pairs transferred off the vendor Dispatch floor toward the warehouse during the selected days.",
    how: [
      "This is the Ready For Dispatch row of Vendor daily production summary.",
      "It is a transfer off Dispatch, not the STN quantity on Vendor Report.",
      "Days before quantity-event logging stay 0.",
    ],
  },
  invoiceQty: {
    title: "Invoice qty",
    about: "Pairs on Vendor Report for purchase orders created in the selected dates.",
    how: [
      "One row per received lot. Invoice qty is the lot’s total units, or the sum of received line quantities when total units is empty.",
      "Only POs that have at least one received lot, and whose create date is inside from/to, are included.",
      "The hint is net short/excess: invoice qty minus STN qty, summed. The report leaves that cell blank when it is zero.",
    ],
  },
  stnQty: {
    title: "WH transfer qty",
    about: "Pairs already written on an active vendor stock transfer note for those invoices.",
    how: [
      "For each Vendor Report row, STN qty is the sum of active transfer-note lines with the same PO number and invoice number.",
      "Void transfer notes are ignored.",
      "The hint is the box count on those received lots.",
    ],
  },
  pendingInward: {
    title: "Pending inward",
    about: "Pairs on those invoices that are not yet on a warehouse transfer and not already M4 or VM4.",
    how: [
      "Per invoice: invoice qty − (STN qty + final-checking M4 on hand + secondary-checking VM4).",
      "The card sums that column. A negative row means more was transferred or rejected than the invoice qty.",
      "M4 on hand is final checking M4 currently on the flow. VM4 is secondary checking VM4, with the old M4 field as a fallback.",
    ],
  },
  poValue: {
    title: "PO value",
    about: "Rupee value of the purchase orders behind the Vendor Report rows in this window.",
    how: [
      "Vendor Report prints the whole PO total on every invoice row.",
      "This card counts each PO once. Summing the column on the report would count a PO again for every lot.",
      "The hint is how many POs and how many invoice rows that value covers.",
    ],
  },
  dailySummary: {
    title: "Vendor daily production summary",
    about: "The month grid of vendor floors, reduced to the selected days.",
    how: [
      "Secondary Checking and Final Checking are M1. The rows under them are defects booked that day.",
      "Branding and Ready For Dispatch are quantity transferred off that floor. Re-Boarding stays hidden.",
      "All vendor POs are summed. This is not the invoice-level Vendor Report.",
    ],
  },
  vendorReport: {
    title: "Vendor Report",
    about: "Invoice reconciliation: one row per received lot, for POs created in the window.",
    how: [
      "Invoice qty, STN qty, boxes, and pending inward are lot figures, so they add across rows.",
      "M1, M2, and M3 are secondary-checking quantities currently on the flows for that lot. M4 is final-checking M4 on hand. VM4 is the secondary-checking vendor return quantity.",
      "Those quality figures are a snapshot, not pairs booked inside the date range.",
    ],
  },
  dailyOutput: {
    title: "Daily output",
    about: "Vendor daily production summary, stacked by day.",
    how: [
      "Floor output is Branding plus Ready For Dispatch (transfers).",
      "M1 is Secondary Checking M1 plus Final Checking M1.",
      "Defects are M2, M3, M4, and VM4 booked that IST day.",
      "A day with no logs is absent. A future day is never included.",
    ],
  },
  outputByRowChart: {
    title: "Output by row",
    about: "The same daily-summary rows, totaled across the selected days.",
    how: [
      "Each bar is one row from Vendor daily production summary.",
      "Defect bars keep the floor name, because M2 and M3 exist under both Secondary Checking and Final Checking.",
      "A zero row is still listed in the table under the chart.",
    ],
  },
  qualityOnHand: {
    title: "Quality on hand",
    about: "Current M1–M4 sitting on the flows for the Vendor Report lots in this window.",
    how: [
      "M1, M2, and M3 are secondary checking. VM4 is secondary checking vendor return. M4 is final checking on hand.",
      "This is not the daily summary. It does not move when you only change which days had bookings, unless the PO create date filter changes the lots.",
      "Slices at zero are hidden.",
    ],
  },
  vendorBars: {
    title: "Top vendors",
    about: "The six vendors with the most invoice qty on Vendor Report in this window.",
    how: [
      "Invoice qty, WH transfer (STN), and pending inward are summed per vendor name.",
      "Pending inward uses the same per-invoice formula as the report, then adds up.",
      "Names longer than 18 characters are shortened on the axis. The table keeps the full name.",
    ],
  },
  outputTable: {
    title: "Output by row",
    about: "Every visible vendor daily-summary row, totaled for the selected days, in report order.",
    how: [
      "Same cells as the daily chart. Order matches the report: Secondary Checking, its defects, Branding, Final Checking, its defects, Ready For Dispatch.",
      "Re-Boarding is omitted.",
      "A row stays at 0 when that floor has no logs in the window.",
    ],
  },
  vendorTable: {
    title: "Vendors",
    about: "Top vendors on Vendor Report, by invoice qty.",
    how: [
      "Up to 8 vendors. Invoice qty, STN qty, and pending inward add across that vendor’s lots.",
      "PO value counts each of that vendor’s POs once.",
      "Vendors outside the top 8 are not in this table. Their pairs are still in the KPI totals.",
    ],
  },
  pendingTable: {
    title: "Highest pending inward",
    about: "The invoices with the most pairs still not transferred to the warehouse.",
    how: [
      "Pending inward = invoice qty − (STN qty + M4 on hand + VM4).",
      "The table keeps the top 8 invoices by that number.",
      "A negative pending means the transfer plus rejects already exceed the invoice qty.",
    ],
  },
} as const satisfies Record<string, SectionInfoContent>;

/** Key of one explained section. */
export type SectionInfoId = keyof typeof SECTION_INFO;
