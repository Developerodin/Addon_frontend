import React from "react";
import { useNavigationMenu } from "@/shared/hooks/useNavigationMenu";

const DashboardIcon = <i className="bx bx-home side-menu__icon"></i>;
const CatalogIcon = <i className="bx bx-package side-menu__icon"></i>;
const ItemsIcon = <i className="bx bx-box side-menu__icon"></i>;
const CategoriesIcon = <i className="bx bx-category side-menu__icon"></i>;
const MaterialIcon = <i className="bx bx-layer side-menu__icon"></i>;
const ProcessIcon = <i className="bx bx-cog side-menu__icon"></i>;
const AttributeIcon = <i className="bx bx-list-ul side-menu__icon"></i>;
const StyleCodeIcon = <i className="bx bx-purchase-tag side-menu__icon"></i>;
const MachinesIcon = <i className="bx bx-cog side-menu__icon"></i>;
const TeamMasterIcon = <i className="bx bx-group side-menu__icon"></i>;
const ContainersMasterIcon = <i className="ri ri-archive-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const SalesIcon = <i className="bx bx-cart side-menu__icon"></i>;
const StoresIcon = <i className="bx bx-store side-menu__icon"></i>;
const AnalyticsIcon = <i className="bx bx-bar-chart side-menu__icon"></i>;
const ReplenishmentIcon = <i className="bx bx-refresh side-menu__icon"></i>;
const FilemanagerIcon = <i className="ri ri-file-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const UsersIcon = <i className="ri ri-user-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const SyncIcon = <i className="bx bx-transfer side-menu__icon"></i>;
const SupervisorIcon = <i className="bx bx-user-check side-menu__icon"></i>;
const ProductionIcon = <i className="bx bx-cog side-menu__icon"></i>;
const FloorIcon = <i className="bx bx-building side-menu__icon"></i>;
const YarnIcon = <i className="ri ri-threads-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const YarnDashboardIcon = <i className="ri ri-dashboard-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const CataloguingIcon = <i className="ri ri-book-open-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const PurchaseIcon = <i className="ri ri-shopping-cart-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const PurchaseReceivedIcon = <i className="ri ri-inbox-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const InventoryIcon = <i className="ri ri-archive-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const IssueIcon = <i className="ri ri-send-plane-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const ReturnIcon = <i className="ri ri-arrow-go-back-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const BrandIcon = <i className="ri ri-price-tag-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const YarnTypeIcon = <i className="ri ri-pantone-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const CountSizeIcon = <i className="ri ri-ruler-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const ColorIcon = <i className="ri ri-palette-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const BlendIcon = <i className="ri ri-mix-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const RequisitionIcon = <i className="ri ri-file-list-3-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const QCIcon = <i className="ri ri-checkbox-circle-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const StorageIcon = <i className="ri ri-stack-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const YarnToVendorIcon = <i className="ri ri-truck-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const WarehouseIcon = <i className="bx bx-store side-menu__icon"></i>;
const OrdersIcon = <i className="ri ri-file-list-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const PickPackIcon = <i className="ri ri-handbag-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const LayoutIcon = <i className="ri ri-layout-grid-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const StockIcon = <i className="ri ri-stack-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const ReportsIcon = <i className="ri ri-file-chart-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const InwardIcon = <i className="ri ri-inbox-unarchive-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const ScanningIcon = <i className="ri ri-qr-scan-2-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const BillingIcon = <i className="ri ri-bill-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const WhmsReturnIcon = <i className="ri ri-arrow-go-back-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const ClientsIcon = <i className="ri ri-contacts-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const VendorPOIcon = <i className="ri ri-truck-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const VendorListIcon = <i className="ri ri-list-unordered side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const RaiseIcon = <i className="ri ri-upload-2-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const ReceiveIcon = <i className="ri ri-download-2-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const CheckingIcon = <i className="ri ri-check-double-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const GRNIcon = <i className="ri ri-file-text-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const DraftPOIcon = <i className="ri ri-draft-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const BrandingIcon = <i className="ri ri-price-tag-3-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const FinalCheckIcon = <i className="ri ri-task-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const DispatchIcon = <i className="ri ri-truck-fill side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const WashingIcon = <i className="ri ri-water-flash-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
const BoardingIcon = <i className="ri ri-airplay-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;
// Badges if needed
const badge = (
  <span className="badge !bg-warning/10 !text-warning !py-[0.25rem] !px-[0.45rem] !text-[0.75em] ms-1">
    New
  </span>
);

const TasksIcon = <i className="ri ri-task-line side-menu__icon" style={{ marginTop: "-10px" }}></i>;

const BaseMenuItems: any = [
  {
    menutitle: "MAIN",
  },
  {
    icon: TasksIcon,
    title: "Tasks",
    type: "sub",
    active: false,
    selected: false,
    path: "/tasks",
    children: [
      {
        icon: TasksIcon,
        path: "/tasks",
        type: "link",
        active: false,
        selected: false,
        title: "Task Manager",
      },
      {
        icon: TasksIcon,
        path: "/tasks/my",
        type: "link",
        active: false,
        selected: false,
        title: "My Tasks",
      },
    ],
  },
  {
    icon: DashboardIcon,
    title: "Dashboard",
    type: "sub",
    active: false,
    selected: false,
    path: "/dashboards",
    children: [
      {
        icon: CatalogIcon,
        path: "/dashboards/catalog",
        type: "link",
        active: false,
        selected: false,
        title: "Catalog Dashboard",
      },
      {
        icon: ProductionIcon,
        path: "/dashboards/production",
        type: "link",
        active: false,
        selected: false,
        title: "Production Dashboard",
      },
      {
        icon: VendorPOIcon,
        path: "/dashboards/vendor",
        type: "link",
        active: false,
        selected: false,
        title: "Vendor Dashboard",
      },
      {
        icon: YarnDashboardIcon,
        path: "/dashboards/yarn",
        type: "link",
        active: false,
        selected: false,
        title: "Yarn Dashboard",
      },
      {
        icon: WarehouseIcon,
        path: "/dashboards/warehouse",
        type: "link",
        active: false,
        selected: false,
        title: "Warehouse Dashboard",
      },
      {
        icon: SalesIcon,
        path: "/dashboards/sales",
        type: "link",
        active: false,
        selected: false,
        title: "Sales & Order Dashboard",
      },
      {
        icon: StyleCodeIcon,
        path: "/dashboards/article",
        type: "link",
        active: false,
        selected: false,
        title: "Article Dashboard",
      },
    ],
  },
  {
    icon: ReportsIcon,
    title: "Reports",
    type: "sub",
    active: false,
    selected: false,
    path: "/reports",
    children: [
      {
        icon: YarnIcon,
        title: "Yarn",
        type: "sub",
        active: false,
        selected: false,
        path: "/reports/section/yarn",
        children: [
          {
            icon: ReportsIcon,
            path: "/reports/yarn-demand",
            type: "link",
            active: false,
            selected: false,
            title: "Yarn Demand",
          },
          {
            icon: YarnDashboardIcon,
            path: "/yarn-management/dashboard",
            type: "link",
            active: false,
            selected: false,
            title: "Live Inventory",
          },
          {
            icon: ReportsIcon,
            path: "/yarn-management/dashboard/report",
            type: "link",
            active: false,
            selected: false,
            title: "Yarn Stock Report",
          },
          {
            icon: ReportsIcon,
            path: "/yarn-management/dashboard/analytics?tab=purchase-orders",
            type: "link",
            active: false,
            selected: false,
            title: "PO Analytics",
          },
          {
            icon: ReportsIcon,
            path: "/yarn-management/dashboard/analytics?tab=yarn",
            type: "link",
            active: false,
            selected: false,
            title: "Yarn Analytics",
          },
        ],
      },
      {
        icon: ProductionIcon,
        title: "Production",
        type: "sub",
        active: false,
        selected: false,
        path: "/reports/section/production",
        children: [
          {
            icon: ReportsIcon,
            path: "/reports/order-tracker",
            type: "link",
            active: false,
            selected: false,
            title: "Order Tracker",
          },
          {
            icon: ReportsIcon,
            path: "/reports/production-order-summary",
            type: "link",
            active: false,
            selected: false,
            title: "Production order summary",
          },
          {
            icon: ReportsIcon,
            path: "/reports/daily-production-summary",
            type: "link",
            active: false,
            selected: false,
            title: "Daily production summary",
          },
          {
            icon: ReportsIcon,
            path: "/reports/advanced-planning",
            type: "link",
            active: false,
            selected: false,
            title: "Advanced Planning",
          },
          {
            icon: ReportsIcon,
            path: "/reports/needle-wise-planning",
            type: "link",
            active: false,
            selected: false,
            title: "Needle Wise Planning",
          },
          {
            icon: ReportsIcon,
            path: "/reports/backlog-report",
            type: "link",
            active: false,
            selected: false,
            title: "Backlog report",
          },
          {
            icon: ReportsIcon,
            path: "/reports/core-report",
            type: "link",
            active: false,
            selected: false,
            title: "Core Report",
          },
        ],
      },
      {
        icon: VendorPOIcon,
        title: "Vendor",
        type: "sub",
        active: false,
        selected: false,
        path: "/reports/section/vendor",
        children: [
          {
            icon: ReportsIcon,
            path: "/reports/vendor-daily-production-summary",
            type: "link",
            active: false,
            selected: false,
            title: "Vendor daily production summary",
          },
          {
            icon: ReportsIcon,
            path: "/reports/invoice-report",
            type: "link",
            active: false,
            selected: false,
            title: "Vendor Report",
          },
        ],
      },
      {
        icon: WarehouseIcon,
        title: "Warehouse",
        type: "sub",
        active: false,
        selected: false,
        path: "/reports/section/warehouse",
        children: [
          {
            icon: ReportsIcon,
            path: "/warehouse-management/reports?tab=warehouse-stock",
            type: "link",
            active: false,
            selected: false,
            title: "Warehouse stock",
          },
          {
            icon: ReportsIcon,
            path: "/warehouse-management/reports?tab=inward",
            type: "link",
            active: false,
            selected: false,
            title: "Inward report",
          },
          {
            icon: ReportsIcon,
            path: "/warehouse-management/reports?tab=order-fulfilment",
            type: "link",
            active: false,
            selected: false,
            title: "Order fulfilment report",
          },
          {
            icon: ReportsIcon,
            path: "/warehouse-management/reports?tab=returns",
            type: "link",
            active: false,
            selected: false,
            title: "Return report",
          },
        ],
      },
      {
        icon: ItemsIcon,
        title: "Article",
        type: "sub",
        active: false,
        selected: false,
        path: "/reports/section/article",
        children: [
          {
            icon: ReportsIcon,
            path: "/reports/article-reports",
            type: "link",
            active: false,
            selected: false,
            title: "Article reports",
          },
        ],
      },
      {
        icon: SalesIcon,
        title: "Sales and Order",
        type: "sub",
        active: false,
        selected: false,
        path: "/reports/section/sales-order",
        children: [
          {
            icon: ReportsIcon,
            path: "/reports/sales-report",
            type: "link",
            active: false,
            selected: false,
            title: "Sales and order report",
          },
        ],
      },
    ],
  },
  {
    icon: CatalogIcon,
    title: "Master Catalog",
    type: "sub",
    active: false,
    selected: false,
    children: [
      {
        icon: ItemsIcon,
        path: "/catalog/items",
        type: "link",
        active: false,
        selected: false,
        title: "Items",
      },
      {
        icon: CategoriesIcon,
        path: "/catalog/categories",
        type: "link",
        active: false,
        selected: false,
        title: "Categories",
      },
      {
        icon: MaterialIcon,
        path: "/catalog/raw-material",
        type: "link",
        active: false,
        selected: false,
        title: "Raw Material",
      },
      {
        icon: ProcessIcon,
        path: "/catalog/processes",
        type: "link",
        active: false,
        selected: false,
        title: "Processes",
      },
      {
        icon: AttributeIcon,
        path: "/catalog/attributes",
        type: "link",
        active: false,
        selected: false,
        title: "Attributes",
      },
      {
        icon: StyleCodeIcon,
        path: "/catalog/style-codes",
        type: "link",
        active: false,
        selected: false,
        title: "Style Codes",
      },
      {
        icon: StyleCodeIcon,
        path: "/catalog/style-code-pairs",
        type: "link",
        active: false,
        selected: false,
        title: "Style Code Pairs",
      },
      {
        icon: MachinesIcon,
        path: "/catalog/machines",
        type: "link",
        active: false,
        selected: false,
        title: "Machines",
      },
      {
        icon: AttributeIcon,
        path: "/catalog/needle-configuration",
        type: "link",
        active: false,
        selected: false,
        title: "Needle Configuration",
      },
      {
        icon: TeamMasterIcon,
        path: "/catalog/team-master",
        type: "link",
        active: false,
        selected: false,
        title: "Team Master",
      },
      {
        icon: ContainersMasterIcon,
        path: "/catalog/containers-master",
        type: "link",
        active: false,
        selected: false,
        title: "Containers Master",
      },
      {
        icon: CataloguingIcon,
        path: "/yarn-management/cataloguing",
        type: "link",
        active: false,
        selected: false,
        title: "Yarn Cataloguing",
      },
      {
        icon: YarnIcon,
        title: "Yarn Master",
        type: "sub",
        active: false,
        selected: false,
        path: "/yarn-management/yarn-master",
        children: [
          {
            icon: BrandIcon,
            path: "/yarn-management/yarn-master/brand",
            type: "link",
            active: false,
            selected: false,
            title: "Brand/Supplier",
          },
          {
            icon: YarnTypeIcon,
            path: "/yarn-management/yarn-master/yarn-type",
            type: "link",
            active: false,
            selected: false,
            title: "Yarn Type",
          },
          {
            icon: CountSizeIcon,
            path: "/yarn-management/yarn-master/count-size",
            type: "link",
            active: false,
            selected: false,
            title: "Count/Size",
          },
          {
            icon: ColorIcon,
            path: "/yarn-management/yarn-master/color",
            type: "link",
            active: false,
            selected: false,
            title: "Color",
          },
          {
            icon: LayoutIcon,
            path: "/yarn-management/yarn-master/blend",
            type: "link",
            active: false,
            selected: false,
            title: "Blend",
          },
        ],
      },
    ],
  },
  {
    icon: SalesIcon,
    title: "Sales",
    type: "sub",
    active: false,
    selected: false,
    children: [
      {
        icon: SalesIcon,
        path: "/sales",
        type: "link",
        active: false,
        selected: false,
        title: "All Sales",
      },
      {
        icon: SalesIcon,
        path: "/sales/master",
        type: "link",
        active: false,
        selected: false,
        title: "Master Sales",
      },
    ],
  },
  {
    icon: StoresIcon,
    title: "Stores",
    type: "link",
    active: false,
    selected: false,
    path: "/stores",
  },
  {
    icon: AnalyticsIcon,
    title: "Analytics",
    type: "link",
    active: false,
    selected: false,
    path: "/analytics",
  },
  {
    icon: ReplenishmentIcon,
    title: "Replenishment Agent",
    type: "link",
    active: false,
    selected: false,
    path: "/replenishment",
  },
  {
    icon: FilemanagerIcon,
    title: "File Manager",
    type: "link",
    active: false,
    selected: false,
    path: "/filemanager",
  },
  {
    icon: UsersIcon,
    title: "Users",
    type: "link",
    active: false,
    selected: false,
    path: "/users",
  },
  {
    icon: SyncIcon,
    title: "Sync conflicts",
    type: "link",
    active: false,
    selected: false,
    path: "/sync/conflicts",
  },
  {
    icon: SupervisorIcon,
    title: "Production Planning",
    type: "sub",
    active: false,
    selected: false,
    path: "/production",
    children: [
      {
        icon: ProductionIcon,
        path: "/production/supervisor",
        type: "link",
        active: false,
        selected: false,
        title: "Production Orders",
      },
      {
        icon: FloorIcon,
        path: "/production/floor-supervisor/knitting",
        type: "link",
        active: false,
        selected: false,
        title: "Knitting Floor",
      },
      {
        icon: FloorIcon,
        path: "/production/floor-supervisor/linking",
        type: "link",
        active: false,
        selected: false,
        title: "Linking Floor",
      },
      {
        icon: FloorIcon,
        path: "/production/floor-supervisor/checking",
        type: "link",
        active: false,
        selected: false,
        title: "Checking Floor",
      },
      {
        icon: FloorIcon,
        path: "/production/floor-supervisor/washing",
        type: "link",
        active: false,
        selected: false,
        title: "Washing Floor",
      },
      {
        icon: FloorIcon,
        path: "/production/floor-supervisor/boarding",
        type: "link",
        active: false,
        selected: false,
        title: "Boarding Floor",
      },
      {
        icon: FloorIcon,
        path: "/production/floor-supervisor/silicon",
        type: "link",
        active: false,
        selected: false,
        title: "Silicon Floor",
      },
      {
        icon: FloorIcon,
        path: "/production/floor-supervisor/secondary-checking",
        type: "link",
        active: false,
        selected: false,
        title: "Secondary Checking Floor",
      },
      {
        icon: FloorIcon,
        path: "/production/floor-supervisor/branding",
        type: "link",
        active: false,
        selected: false,
        title: "Branding Floor",
      },
      {
        icon: FloorIcon,
        path: "/production/floor-supervisor/re-boarding",
        type: "link",
        active: false,
        selected: false,
        title: "Re-Boarding Floor",
      },
      {
        icon: FloorIcon,
        path: "/production/floor-supervisor/final-checking",
        type: "link",
        active: false,
        selected: false,
        title: "Final Checking Floor",
      },
      {
        icon: FloorIcon,
        path: "/production/floor-supervisor/dispatch",
        type: "link",
        active: false,
        selected: false,
        title: "Dispatch Floor",
      },
      {
        icon: FloorIcon,
        path: "/production/m2-management",
        type: "link",
        active: false,
        selected: false,
        title: "M2 Management",
      },
      {
        icon: FloorIcon,
        path: "/production/m4-management",
        type: "link",
        active: false,
        selected: false,
        title: "M4 Management",
      },
      {
        icon: FloorIcon,
        path: "/production/m3-management",
        type: "link",
        active: false,
        selected: false,
        title: "M3 Management",
      },
      // Warehouse Floor – commented out from navbar
      // {
      //   icon: FloorIcon,
      //   path: "/production/floor-supervisor/warehouse",
      //   type: "link",
      //   active: false,
      //   selected: false,
      //   title: "Warehouse Floor",
      // },
      // Machine Floor – commented out from navbar
      // {
      //   icon: FloorIcon,
      //   path: "/production/floor-supervisor/machine-floor",
      //   type: "link",
      //   active: false,
      //   selected: false,
      //   title: "Machine Floor",
      // },
    ],
  },
  {
    icon: AnalyticsIcon,
    title: "Yarn Management",
    type: "sub",
    active: false,
    selected: false,
    path: "/yarn-management",
    children: [
      {
        icon: PurchaseIcon,
        title: "Purchase Management",
        type: "sub",
        active: false,
        selected: false,
        path: "/yarn-management/purchase-management",
        children: [
          {
            icon: RequisitionIcon,
            path: "/yarn-management/purchase-management/requisition-list",
            type: "link",
            active: false,
            selected: false,
            title: "Requisition list",
          },
          {
            icon: PurchaseIcon,
            path: "/yarn-management/purchase-management/purchase",
            type: "link",
            active: false,
            selected: false,
            title: "All POs",
          },
          {
            icon: PurchaseReceivedIcon,
            path: "/yarn-management/purchase-management/purchase-order-received",
            type: "link",
            active: false,
            selected: false,
            title: "PO Received",
          },
          {
            icon: DraftPOIcon,
            path: "/yarn-management/purchase-management/draft-pos",
            type: "link",
            active: false,
            selected: false,
            title: "Draft POs",
          },
          {
            icon: ReturnIcon,
            path: "/yarn-management/purchase-management/po-return",
            type: "link",
            active: false,
            selected: false,
            title: "PO Return",
          },
          {
            icon: ReturnIcon,
            path: "/yarn-management/purchase-management/po-return-challan",
            type: "link",
            active: false,
            selected: false,
            title: "PO Return Challan",
          },
          {
            icon: PurchaseReceivedIcon,
            path: "/yarn-management/grn",
            type: "link",
            active: false,
            selected: false,
            title: "GRN History",
          },
          {
            icon: QCIcon,
            path: "/yarn-management/purchase-management/yarn-qc",
            type: "link",
            active: false,
            selected: false,
            title: "Yarn QC",
          },
        ],
      },
      {
        icon: IssueIcon,
        title: "Yarn Issue",
        type: "sub",
        active: false,
        selected: false,
        path: "/yarn-management/yarn-issue",
        children: [
          {
            icon: IssueIcon,
            path: "/yarn-management/yarn-issue",
            type: "link",
            active: false,
            selected: false,
            title: "Issue for orders",
          },
          {
            icon: IssueIcon,
            path: "/yarn-management/yarn-issue/linking-sampling",
            type: "link",
            active: false,
            selected: false,
            title: "Linking & sampling",
          },
        ],
      },
      {
        icon: ReturnIcon,
        path: "/yarn-management/yarn-return",
        type: "link",
        active: false,
        selected: false,
        title: "Yarn Return",
      },
      {
        icon: StorageIcon,
        path: "/yarn-management/purchase-management/yarn-storage",
        type: "link",
        active: false,
        selected: false,
        title: "Yarn Storage",
      },
      {
        icon: YarnToVendorIcon,
        path: "/yarn-management/purchase-management/yarn-to-vendor",
        type: "link",
        active: false,
        selected: false,
        title: "Yarn to Vendor",
      },
    ],
  },
  {
    icon: VendorPOIcon,
    title: "Vendor PO",
    type: "sub",
    active: false,
    selected: false,
    path: "/vendor-po",
    children: [
      {
        icon: PurchaseIcon,
        title: "Purchase Management",
        type: "sub",
        active: false,
        selected: false,
        path: "/vendor-po/purchase-management",
        children: [
          {
            icon: VendorListIcon,
            path: "/vendor-po/vendor-list",
            type: "link",
            active: false,
            selected: false,
            title: "Vendor List",
          },
          {
            icon: PurchaseIcon,
            path: "/vendor-po/purchase-management/purchase",
            type: "link",
            active: false,
            selected: false,
            title: "Vendor PO Raise",
          },
          {
            icon: PurchaseReceivedIcon,
            path: "/vendor-po/purchase-management/purchase-order-received",
            type: "link",
            active: false,
            selected: false,
            title: "Vendor PO Receive",
          },
          {
            icon: GRNIcon,
            path: "/vendor-po/grn",
            type: "link",
            active: false,
            selected: false,
            title: "GRN",
          },
          {
            icon: PurchaseIcon,
            path: "/vendor-po/purchase-management/po-return",
            type: "link",
            active: false,
            selected: false,
            title: "PO Return",
          },
        ],
      },
      {
        icon: CheckingIcon,
        path: "/vendor-po/secondary-checking",
        type: "link",
        active: false,
        selected: false,
        title: "Secondary Checking",
      },
      {
        icon: BrandingIcon,
        path: "/vendor-po/branding",
        type: "link",
        active: false,
        selected: false,
        title: "Branding",
      },
      {
        icon: BrandingIcon,
        path: "/vendor-po/re-boarding",
        type: "link",
        active: false,
        selected: false,
        title: "Re-Boarding",
      },
      {
        icon: FinalCheckIcon,
        path: "/vendor-po/final-checking",
        type: "link",
        active: false,
        selected: false,
        title: "Final Checking",
      },
      {
        icon: DispatchIcon,
        path: "/vendor-po/dispatch",
        type: "link",
        active: false,
        selected: false,
        title: "Dispatch",
      },
      {
        icon: FloorIcon,
        path: "/vendor-po/m2-management",
        type: "link",
        active: false,
        selected: false,
        title: "M2 Management",
      },
      {
        icon: FloorIcon,
        path: "/vendor-po/m4-management",
        type: "link",
        active: false,
        selected: false,
        title: "M4 Management",
      },
      {
        icon: FloorIcon,
        path: "/vendor-po/m3-management",
        type: "link",
        active: false,
        selected: false,
        title: "M3 Management",
      },
    ],
  },
  {
    icon: WarehouseIcon,
    title: "WHMS",
    type: "sub",
    active: false,
    selected: false,
    path: "/warehouse-management",
    children: [
      {
        icon: OrdersIcon,
        title: "Order Management",
        type: "sub",
        active: false,
        selected: false,
        path: "/warehouse-management/order-management",
        children: [
          {
            icon: OrdersIcon,
            path: "/warehouse-management/orders",
            type: "link",
            active: false,
            selected: false,
            title: "Orders",
          },
          {
            icon: ClientsIcon,
            path: "/warehouse-management/clients",
            type: "link",
            active: false,
            selected: false,
            title: "Clients",
          },
        ],
      },
      {
        icon: ProcessIcon,
        title: "Fulfilment Flow",
        type: "sub",
        active: false,
        selected: false,
        path: "/warehouse-management/fulfilment-flow",
        children: [
          {
            icon: PickPackIcon,
            path: "/warehouse-management/pick-pack",
            type: "link",
            active: false,
            selected: false,
            title: "Pick & Pack",
          },
          {
            icon: ScanningIcon,
            path: "/warehouse-management/scanning",
            type: "link",
            active: false,
            selected: false,
            title: "Scanning",
          },
          {
            icon: BillingIcon,
            path: "/warehouse-management/billing",
            type: "link",
            active: false,
            selected: false,
            title: "Billing",
          },
          {
            icon: DispatchIcon,
            path: "/warehouse-management/dispatch",
            type: "link",
            active: false,
            selected: false,
            title: "Dispatch",
          },
        ],
      },
      {
        icon: StockIcon,
        title: "Stock & Inward",
        type: "sub",
        active: false,
        selected: false,
        path: "/warehouse-management/stock-inward",
        children: [
          {
            icon: InwardIcon,
            path: "/warehouse-management/inward",
            type: "link",
            active: false,
            selected: false,
            title: "Inward",
          },
          {
            icon: StockIcon,
            path: "/warehouse-management/stock",
            type: "link",
            active: false,
            selected: false,
            title: "Stock",
          },
          {
            icon: LayoutIcon,
            path: "/warehouse-management/layout",
            type: "link",
            active: false,
            selected: false,
            title: "Warehouse Layout",
          },
        ],
      },
      {
        icon: WhmsReturnIcon,
        path: "/warehouse-management/returns",
        type: "link",
        active: false,
        selected: false,
        title: "Returns",
      },
    ],
  },
];

// Hook to get filtered menu items based on navigation permissions
export const useMenuItems = () => {
  const filteredItems = useNavigationMenu(BaseMenuItems);
  console.log('useMenuItems - BaseMenuItems length:', BaseMenuItems.length);
  console.log('useMenuItems - filteredItems length:', filteredItems?.length);
  return filteredItems || BaseMenuItems; // Fallback to base items if filtered is empty
};

// Export the base menu items for backward compatibility
export const MenuItems = BaseMenuItems;
