"use client"
import React from 'react'
import { User } from '@/shared/services/userService'
import { mergeTasksPermissions } from '@/shared/contextapi/navigationContext'

type NavigationState = Partial<User['navigation']>

interface NavigationPermissionsProps {
  navigation: NavigationState
  onChange: (section: string, subsection: string | null, subsubsection: string | null, value: boolean) => void
}

const NavigationPermissions: React.FC<NavigationPermissionsProps> = ({ navigation, onChange }) => {
  const mainSections = [
    { key: 'Stores', label: 'Stores' },
    { key: 'Analytics', label: 'Analytics' },
    { key: 'Replenishment Agent', label: 'Replenishment Agent' },
    { key: 'File Manager', label: 'File Manager' },
    { key: 'Help & Support', label: 'Help & Support' },
    { key: 'Users', label: 'Users Management' },
    { key: 'Sync Conflicts', label: 'Sync conflicts' },
  ]

  const dashboardSections = [
    { key: 'Catalog Dashboard', label: 'Catalog Dashboard' },
    { key: 'Production Dashboard', label: 'Production Dashboard' },
    { key: 'Vendor Dashboard', label: 'Vendor Dashboard' },
    { key: 'Yarn Dashboard', label: 'Yarn Dashboard' },
    { key: 'Warehouse Dashboard', label: 'Warehouse Dashboard' },
    { key: 'Sales & Order Dashboard', label: 'Sales & Order Dashboard' },
    { key: 'Article Dashboard', label: 'Article Dashboard' },
  ]

  const reportGroups = [
    {
      title: 'Yarn',
      items: [
        { key: 'Yarn Demand', label: 'Yarn Demand' },
        { key: 'Live Inventory', label: 'Live Inventory' },
        { key: 'Yarn Stock Report', label: 'Yarn Stock Report' },
        { key: 'PO Analytics', label: 'PO Analytics' },
        { key: 'Yarn Analytics', label: 'Yarn Analytics' },
      ],
    },
    {
      title: 'Production',
      items: [
        { key: 'Order Tracker', label: 'Order Tracker' },
        { key: 'Production order summary', label: 'Production order summary' },
        { key: 'Daily production summary', label: 'Daily production summary' },
        { key: 'Advanced Planning', label: 'Advanced Planning' },
        { key: 'Needle Wise Planning', label: 'Needle Wise Planning' },
        { key: 'Backlog report', label: 'Backlog report' },
        { key: 'Core Report', label: 'Core Report' },
      ],
    },
    {
      title: 'Vendor',
      items: [
        { key: 'Vendor daily production summary', label: 'Vendor daily production summary' },
        { key: 'Invoice Report', label: 'Vendor Report' },
      ],
    },
    {
      title: 'Warehouse',
      items: [
        { key: 'Warehouse stock', label: 'Warehouse stock' },
        { key: 'Inward report', label: 'Inward report' },
        { key: 'Order fulfilment report', label: 'Order fulfilment report' },
        { key: 'Return report', label: 'Return report' },
      ],
    },
    {
      title: 'Article',
      items: [{ key: 'Article reports', label: 'Article reports' }],
    },
    {
      title: 'Sales and Order',
      items: [{ key: 'Sales report', label: 'Sales and order report' }],
    },
  ]

  const catalogSections = [
    { key: 'Items', label: 'Items' },
    { key: 'Categories', label: 'Categories' },
    { key: 'Raw Material', label: 'Raw Material' },
    { key: 'Processes', label: 'Processes' },
    { key: 'Attributes', label: 'Attributes' },
    { key: 'Style Codes', label: 'Style Codes' },
    { key: 'Style Code Pairs', label: 'Style Code Pairs' },
    { key: 'Machines', label: 'Machines' },
    { key: 'Needle Configuration', label: 'Needle Configuration' },
    { key: 'Team Master', label: 'Team Master' },
    { key: 'Containers Master', label: 'Containers Master' }
  ]

  const salesSections = [
    { key: 'All Sales', label: 'All Sales' },
    { key: 'Master Sales', label: 'Master Sales' }
  ]

  const productionPlanningSections = [
    { key: 'Production Orders', label: 'Production Orders' },
    { key: 'Knitting Floor', label: 'Knitting Floor' },
    { key: 'Linking Floor', label: 'Linking Floor' },
    { key: 'Checking Floor', label: 'Checking Floor' },
    { key: 'Washing Floor', label: 'Washing Floor' },
    { key: 'Boarding Floor', label: 'Boarding Floor' },
    { key: 'Silicon Floor', label: 'Silicon Floor' },
    { key: 'Secondary Checking Floor', label: 'Secondary Checking Floor' },
    { key: 'Branding Floor', label: 'Branding Floor' },
    { key: 'Re-Boarding Floor', label: 'Re-Boarding Floor' },
    { key: 'Final Checking Floor', label: 'Final Checking Floor' },
    { key: 'Dispatch Floor', label: 'Dispatch Floor' },
    { key: 'M4 Management', label: 'M4 Management' },
    { key: 'M2 Management', label: 'M2 Management' },
    { key: 'M3 Management', label: 'M3 Management' },
    { key: 'Machine Floor', label: 'Machine Floor' },
    { key: 'Warehouse Floor', label: 'Warehouse Floor' }
  ]

  const yarnManagementSections = [
    { key: 'Dashboard', label: 'Dashboard' },
    { key: 'Analytics & reports', label: 'Analytics & reports' },
    { key: 'Inventory', label: 'Inventory' },
    { key: 'Cataloguing', label: 'Cataloguing' },
    { key: 'Yarn Return', label: 'Yarn Return' }
  ]

  const yarnIssueSections = [
    { key: 'Issue for orders', label: 'Issue for orders' },
    { key: 'Linking & sampling', label: 'Linking & sampling' }
  ]

  const purchaseManagementSections = [
    { key: 'Requisition list', label: 'Requisition list' },
    { key: 'Purchase Order', label: 'All POs' },
    { key: 'Purchase Order Recevied', label: 'PO Received' },
    { key: 'Draft POs', label: 'Draft POs' },
    { key: 'PO Return', label: 'PO Return' },
    { key: 'PO Return Challan', label: 'PO Return Challan' },
    { key: 'GRN History', label: 'GRN History' },
    { key: 'Yarn QC', label: 'Yarn QC' },
    { key: 'Yarn Storage', label: 'Yarn Storage' },
    { key: 'Yarn to Vendor', label: 'Yarn to Vendor' }
  ]

  const yarnMasterSections = [
    { key: 'Brand', label: 'Brand' },
    { key: 'Yarn Type', label: 'Yarn Type' },
    { key: 'Count/Size', label: 'Count/Size' },
    { key: 'Color', label: 'Color' },
    { key: 'Blend', label: 'Blend' }
  ]

  const warehouseOrderSections = [
    { key: 'Orders', label: 'Orders' },
    { key: 'Clients', label: 'Clients' },
  ]

  const warehouseFulfilmentSections = [
    { key: 'Pick&Pack', label: 'Pick & Pack' },
    { key: 'Scanning', label: 'Scanning' },
    { key: 'Billing', label: 'Billing' },
    { key: 'Dispatch', label: 'Dispatch' },
  ]

  const warehouseStockSections = [
    { key: 'Inward', label: 'Inward' },
    { key: 'Stock', label: 'Stock' },
    { key: 'Layout', label: 'Warehouse Layout' },
  ]

  const warehouseOtherSections = [
    { key: 'Returns', label: 'Returns' },
    { key: 'Reports', label: 'Reports' },
  ]
  const vendorPOSections = [
    { key: 'Vendor List', label: 'Vendor List' },
    { key: 'Vendor PO Raise', label: 'Vendor PO Raise' },
    { key: 'Vendor PO Receive', label: 'Vendor PO Receive' },
    { key: 'Secondary Checking', label: 'Secondary Checking' },
    { key: 'Branding', label: 'Branding' },
    { key: 'Re-Boarding', label: 'Re-Boarding' },
    { key: 'Final Checking', label: 'Final Checking' },
    { key: 'Dispatch', label: 'Dispatch' },
    { key: 'M2 Management', label: 'M2 Management' },
    { key: 'M3 Management', label: 'M3 Management' },
    { key: 'M4 Management', label: 'M4 Management' },
    { key: 'Counting & Dispatch', label: 'Counting & Dispatch' },
    { key: 'GRN', label: 'GRN' },
    { key: 'Vendor PO Return', label: 'Vendor PO Return' },
    { key: 'Vendor PO Return Challan', label: 'Vendor PO Return Challan' }
  ]

  return (
    <div className="pt-6 border-t border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Navigation Permissions</h3>

      <div className="space-y-6">
        <div>
          <h4 className="text-md font-medium text-gray-900 mb-3">Main Sections</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {mainSections.map((section) => (
              <label key={section.key} className="flex items-center">
                <input
                  type="checkbox"
                  checked={(navigation as any)[section.key] === true}
                  onChange={(e) => onChange(section.key, null, null, e.target.checked)}
                  className="rounded border-gray-300 text-primary focus:ring-primary"
                />
                <span className="ml-2 text-sm text-gray-700">{section.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-md font-medium text-gray-900 mb-3">Tasks</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 ml-4">
            {[
              { key: 'Task Manager', label: 'Task Manager' },
              { key: 'My Tasks', label: 'My Tasks' },
            ].map((item) => {
              const tasksNav = mergeTasksPermissions(navigation.Tasks);
              const checked = tasksNav[item.key as 'Task Manager' | 'My Tasks'] === true;
              return (
                <label key={item.key} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => onChange('Tasks', item.key, null, e.target.checked)}
                    className="rounded border-gray-300 text-primary focus:ring-primary"
                    aria-label={item.label}
                  />
                  <span className="ml-2 text-sm text-gray-700">{item.label}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div>
          <h4 className="text-md font-medium text-gray-900 mb-3">Dashboard</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 ml-4">
            {dashboardSections.map((subsection) => (
              <label key={subsection.key} className="flex items-center">
                <input
                  type="checkbox"
                  checked={(navigation.Dashboard as Record<string, boolean> | undefined)?.[subsection.key] === true}
                  onChange={(e) => onChange('Dashboard', subsection.key, null, e.target.checked)}
                  className="rounded border-gray-300 text-primary focus:ring-primary"
                />
                <span className="ml-2 text-sm text-gray-700">{subsection.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-md font-medium text-gray-900 mb-3">Reports</h4>
          <div className="space-y-4 ml-4">
            {reportGroups.map((group) => (
              <div key={group.title}>
                <h5 className="text-sm font-medium text-gray-800 mb-2">{group.title}</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 ml-4">
                  {group.items.map((subsection) => (
                    <label key={subsection.key} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={(navigation.Reports as Record<string, boolean> | undefined)?.[subsection.key] === true}
                        onChange={(e) => onChange('Reports', subsection.key, null, e.target.checked)}
                        className="rounded border-gray-300 text-primary focus:ring-primary"
                        aria-label={subsection.label}
                      />
                      <span className="ml-2 text-sm text-gray-700">{subsection.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-md font-medium text-gray-900 mb-3">Master Catalog</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 ml-4">
            {catalogSections.map((subsection) => (
              <label key={subsection.key} className="flex items-center">
                <input
                  type="checkbox"
                  checked={(navigation.Catalog as any)?.[subsection.key] === true}
                  onChange={(e) => onChange('Catalog', subsection.key, null, e.target.checked)}
                  className="rounded border-gray-300 text-primary focus:ring-primary"
                />
                <span className="ml-2 text-sm text-gray-700">{subsection.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-md font-medium text-gray-900 mb-3">Sales</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 ml-4">
            {salesSections.map((subsection) => (
              <label key={subsection.key} className="flex items-center">
                <input
                  type="checkbox"
                  checked={(navigation.Sales as any)?.[subsection.key] === true}
                  onChange={(e) => onChange('Sales', subsection.key, null, e.target.checked)}
                  className="rounded border-gray-300 text-primary focus:ring-primary"
                />
                <span className="ml-2 text-sm text-gray-700">{subsection.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-md font-medium text-gray-900 mb-3">Production Planning</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 ml-4">
            {productionPlanningSections.map((subsection) => (
              <label key={subsection.key} className="flex items-center">
                <input
                  type="checkbox"
                  checked={(navigation['Production Planning'] as any)?.[subsection.key] === true}
                  onChange={(e) => onChange('Production Planning', subsection.key, null, e.target.checked)}
                  className="rounded border-gray-300 text-primary focus:ring-primary"
                />
                <span className="ml-2 text-sm text-gray-700">{subsection.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-md font-medium text-gray-900 mb-3">Yarn Management</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 ml-4">
            {yarnManagementSections.map((subsection) => (
              <label key={subsection.key} className="flex items-center">
                <input
                  type="checkbox"
                  checked={(navigation['Yarn Management'] as any)?.[subsection.key] === true}
                  onChange={(e) => onChange('Yarn Management', subsection.key, null, e.target.checked)}
                  className="rounded border-gray-300 text-primary focus:ring-primary"
                />
                <span className="ml-2 text-sm text-gray-700">{subsection.label}</span>
              </label>
            ))}
          </div>

          <div className="mt-4 ml-8">
            <h5 className="text-sm font-medium text-gray-800 mb-2">Yarn Issue</h5>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 ml-4">
              {yarnIssueSections.map((subsubsection) => (
                <label key={subsubsection.key} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={(() => {
                      const yi = (navigation['Yarn Management'] as any)?.['Yarn Issue'];
                      if (typeof yi === 'boolean') return yi === true;
                      return yi?.[subsubsection.key] === true;
                    })()}
                    onChange={(e) => onChange('Yarn Management', 'Yarn Issue', subsubsection.key, e.target.checked)}
                    className="rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <span className="ml-2 text-sm text-gray-700">{subsubsection.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="mt-4 ml-8">
            <h5 className="text-sm font-medium text-gray-800 mb-2">Purchase Management</h5>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 ml-4">
              {purchaseManagementSections.map((subsubsection) => (
                <label key={subsubsection.key} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={(navigation['Yarn Management'] as any)?.['Purchase Management']?.[subsubsection.key] === true}
                    onChange={(e) => onChange('Yarn Management', 'Purchase Management', subsubsection.key, e.target.checked)}
                    className="rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <span className="ml-2 text-sm text-gray-700">{subsubsection.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="mt-4 ml-8">
            <h5 className="text-sm font-medium text-gray-800 mb-2">Yarn Master</h5>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 ml-4">
              {yarnMasterSections.map((subsubsection) => (
                <label key={subsubsection.key} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={(navigation['Yarn Management'] as any)?.['Yarn Master']?.[subsubsection.key] === true}
                    onChange={(e) => onChange('Yarn Management', 'Yarn Master', subsubsection.key, e.target.checked)}
                    className="rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <span className="ml-2 text-sm text-gray-700">{subsubsection.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-md font-medium text-gray-900 mb-3">Warehouse Management</h4>
          <div className="space-y-4 ml-4">
            <div>
              <h5 className="text-sm font-medium text-gray-800 mb-2">Order Management</h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 ml-4">
                {warehouseOrderSections.map((subsection) => (
                  <label key={subsection.key} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={(navigation['Warehouse Management'] as any)?.[subsection.key] === true}
                      onChange={(e) => onChange('Warehouse Management', subsection.key, null, e.target.checked)}
                      className="rounded border-gray-300 text-primary focus:ring-primary"
                    />
                    <span className="ml-2 text-sm text-gray-700">{subsection.label}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <h5 className="text-sm font-medium text-gray-800 mb-2">Fulfilment Flow</h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 ml-4">
                {warehouseFulfilmentSections.map((subsection) => (
                  <label key={subsection.key} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={(navigation['Warehouse Management'] as any)?.[subsection.key] === true}
                      onChange={(e) => onChange('Warehouse Management', subsection.key, null, e.target.checked)}
                      className="rounded border-gray-300 text-primary focus:ring-primary"
                    />
                    <span className="ml-2 text-sm text-gray-700">{subsection.label}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <h5 className="text-sm font-medium text-gray-800 mb-2">Stock & Inward</h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 ml-4">
                {warehouseStockSections.map((subsection) => (
                  <label key={subsection.key} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={(navigation['Warehouse Management'] as any)?.[subsection.key] === true}
                      onChange={(e) => onChange('Warehouse Management', subsection.key, null, e.target.checked)}
                      className="rounded border-gray-300 text-primary focus:ring-primary"
                    />
                    <span className="ml-2 text-sm text-gray-700">{subsection.label}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <h5 className="text-sm font-medium text-gray-800 mb-2">Returns & Reports</h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 ml-4">
                {warehouseOtherSections.map((subsection) => (
                  <label key={subsection.key} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={(navigation['Warehouse Management'] as any)?.[subsection.key] === true}
                      onChange={(e) => onChange('Warehouse Management', subsection.key, null, e.target.checked)}
                      className="rounded border-gray-300 text-primary focus:ring-primary"
                    />
                    <span className="ml-2 text-sm text-gray-700">{subsection.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-md font-medium text-gray-900 mb-3">Vendor PO</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 ml-4">
            {vendorPOSections.map((subsection) => (
              <label key={subsection.key} className="flex items-center">
                <input
                  type="checkbox"
                  checked={(navigation['Vendor PO'] as any)?.[subsection.key] === true}
                  onChange={(e) => onChange('Vendor PO', subsection.key, null, e.target.checked)}
                  className="rounded border-gray-300 text-primary focus:ring-primary"
                />
                <span className="ml-2 text-sm text-gray-700">{subsection.label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default NavigationPermissions
