"use client";

import React, { useState, useEffect, useCallback } from "react";
import Seo from "@/shared/layout-components/seo/seo";
import { Toaster, toast } from "react-hot-toast";
import HelpIcon from "@/shared/components/HelpIcon";
import {
  containersMasterService,
  hasActiveItems,
  type ContainerMaster,
  type ContainerStatus,
  type ContainerType,
  type CreateContainerBody,
  type UpdateContainerBody,
} from "@/shared/services/containersMasterService";
import BulkCreateContainersModal from "./components/BulkCreateContainersModal";
import ContainerLogsDrawer from "./components/ContainerLogsDrawer";
import { QZTrayLoader, QZTrayStatus, QZTrayUntrustedWarning, QZTrayRequestBlocked } from "@/shared/components/qzTray";
import { printContainerLabels, connectQZ, getDefaultPrinter, isQZLoaded } from "@/shared/utils/qzTrayOther";

/** Exact text (after trim + uppercase) users must enter to confirm a single-container reset. */
const SINGLE_CONTAINER_RESET_CONFIRM_PHRASE = "RESET";

function getPagination(current: number, total: number): (number | "...")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, "...", total];
  if (current >= total - 3) return [1, "...", total - 4, total - 3, total - 2, total - 1, total];
  return [1, "...", current - 1, current, current + 1, "...", total];
}

const ContainersMasterPage = () => {
  const [rows, setRows] = useState<ContainerMaster[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<ContainerStatus | "">("");
  const [filterType, setFilterType] = useState<ContainerType | "">("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);

  const [sideModalOpen, setSideModalOpen] = useState(false);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [editingContainer, setEditingContainer] = useState<ContainerMaster | null>(null);
  const [formStatus, setFormStatus] = useState<ContainerStatus>("Active");
  const [formContainerName, setFormContainerName] = useState("");
  const [formType, setFormType] = useState<ContainerType>("bag");
  const [formTearWeight, setFormTearWeight] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [resettingActive, setResettingActive] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [resetContainerTarget, setResetContainerTarget] = useState<ContainerMaster | null>(null);
  const [resetContainerConfirmInput, setResetContainerConfirmInput] = useState("");
  const [resettingContainerId, setResettingContainerId] = useState<string | null>(null);

  const [showPrintModal, setShowPrintModal] = useState(false);
  const [printModalContainers, setPrintModalContainers] = useState<ContainerMaster[]>([]);
  const [showActiveItemsDrawer, setShowActiveItemsDrawer] = useState(false);
  const [activeItemsContainer, setActiveItemsContainer] = useState<ContainerMaster | null>(null);
  const [activeItemsDrawerLoading, setActiveItemsDrawerLoading] = useState(false);
  const [logsContainer, setLogsContainer] = useState<ContainerMaster | null>(null);
  const [printSelectedIds, setPrintSelectedIds] = useState<string[]>([]);
  const [isPrinting, setIsPrinting] = useState(false);
  const [printSettings, setPrintSettings] = useState({
    paperSize: '50mm * 70mm' as '4x6' | '6x4' | '50mm * 70mm' | '50mm * 25mm',
    paperWidth: 398,
    paperHeight: 558,
    labelsPerPage: 1,
    columnsPerRow: 1,
    firstLabelTopMargin: 0,
    // Default sizes tuned specifically for 50×70mm labels
    qrCodeSize: 12,
    detailsFontSize: 35,
    orientation: 'vertical' as 'horizontal' | 'vertical',
  });

  const fetchList = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await containersMasterService.list({
        page,
        limit,
        search: search || undefined,
        status: filterStatus || undefined,
        type: filterType || undefined,
        sortBy: sortBy || undefined,
      });
      setRows(data.results);
      setTotalPages(data.totalPages);
      setTotalResults(data.totalResults);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load containers");
      setRows([]);
      setTotalPages(1);
      setTotalResults(0);
    } finally {
      setIsLoading(false);
    }
  }, [page, limit, search, filterStatus, filterType, sortBy]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  useEffect(() => {
    setPage(1);
  }, [search, filterStatus, filterType]);

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedIds([]);
    } else {
      setSelectedIds(rows.map((r) => r._id));
    }
    setSelectAll(!selectAll);
  };

  const handleRowSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((x) => x !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const openAddModal = () => {
    setEditingContainer(null);
    setFormStatus("Active");
    setFormContainerName("");
    setFormType("bag");
    setFormTearWeight("");
    setSideModalOpen(true);
  };

  const openEditModal = (row: ContainerMaster) => {
    setEditingContainer(row);
    setFormStatus(row.status);
    setFormContainerName(row.containerName ?? "");
    setFormType((row.type as ContainerType) ?? "bag");
    setFormTearWeight(row.tearWeight != null ? String(row.tearWeight) : "");
    setSideModalOpen(true);
  };

  const closeModal = () => {
    setSideModalOpen(false);
    setEditingContainer(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingContainer) {
        const body: UpdateContainerBody = {
          status: formStatus,
          containerName: formContainerName.trim() || undefined,
          type: formType,
          tearWeight: formTearWeight ? parseFloat(formTearWeight) : undefined,
        };
        await containersMasterService.update(editingContainer._id, body);
        toast.success("Container updated");
      } else {
        const body: CreateContainerBody = {
          status: formStatus,
          containerName: formContainerName.trim() || undefined,
          type: formType,
          tearWeight: formTearWeight ? parseFloat(formTearWeight) : undefined,
        };
        await containersMasterService.create(body);
        toast.success("Container created");
      }
      closeModal();
      fetchList();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this container?")) return;
    setDeletingId(id);
    try {
      await containersMasterService.remove(id);
      toast.success("Container deleted");
      fetchList();
      setSelectedIds((prev) => prev.filter((x) => x !== id));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete");
    } finally {
      setDeletingId(null);
    }
  };

  const handleResetActive = async () => {
    setShowResetConfirm(false);
    setResettingActive(true);
    try {
      await containersMasterService.resetActive();
      toast.success("All containers have been reset");
      fetchList();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Reset failed");
    } finally {
      setResettingActive(false);
    }
  };

  /** Opens typed-confirmation modal to clear active assignments for one container. */
  const openResetContainerModal = (row: ContainerMaster) => {
    setResetContainerTarget(row);
    setResetContainerConfirmInput("");
  };

  /** Closes the single-container reset modal and clears transient input. */
  const closeResetContainerModal = () => {
    setResetContainerTarget(null);
    setResetContainerConfirmInput("");
  };

  /** Clears active floor/items via API after phrase validation. */
  const handleConfirmedResetOneContainer = async () => {
    if (!resetContainerTarget) return;
    if (resetContainerConfirmInput.trim().toUpperCase() !== SINGLE_CONTAINER_RESET_CONFIRM_PHRASE) {
      toast.error(`Enter ${SINGLE_CONTAINER_RESET_CONFIRM_PHRASE} exactly to confirm`);
      return;
    }
    const { _id: targetId, barcode } = resetContainerTarget;
    setResettingContainerId(targetId);
    try {
      await containersMasterService.clearActiveByBarcode(barcode);
      toast.success("Container reset — active assignments cleared");
      closeResetContainerModal();
      if (activeItemsContainer?._id === targetId) {
        setShowActiveItemsDrawer(false);
        setActiveItemsContainer(null);
      }
      fetchList();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Reset failed");
    } finally {
      setResettingContainerId(null);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Delete ${selectedIds.length} selected container(s)?`)) return;
    toast.loading("Deleting...");
    try {
      await Promise.all(selectedIds.map((id) => containersMasterService.remove(id)));
      toast.dismiss();
      toast.success("Selected containers deleted");
      setSelectedIds([]);
      setSelectAll(false);
      fetchList();
    } catch (err) {
      toast.dismiss();
      toast.error(err instanceof Error ? err.message : "Bulk delete failed");
    }
  };

  const openPrintModal = () => {
    if (selectedIds.length === 0) {
      toast.error("Select at least one container to print");
      return;
    }
    const toShow = rows.filter((r) => selectedIds.includes(r._id));
    setPrintModalContainers(toShow);
    setPrintSelectedIds([...selectedIds]);
    setShowPrintModal(true);
  };

  const handlePaperSizeChange = (size: '4x6' | '6x4' | '50mm * 70mm' | '50mm * 25mm') => {
    if (size === '50mm * 25mm') {
      setPrintSettings((s) => ({
        ...s,
        paperSize: size,
        paperWidth: 398,
        paperHeight: 199,
        // Original compact label defaults
        qrCodeSize: 4,
        detailsFontSize: 24,
      }));
    } else if (size === '50mm * 70mm') {
      // For 50mm × 70mm labels we lock in the
      // larger QR and name font so the user
      // doesn't need to adjust manually.
      setPrintSettings((s) => ({
        ...s,
        paperSize: size,
        paperWidth: 398,
        paperHeight: 558,
        qrCodeSize: 12,
        detailsFontSize: 35,
      }));
    } else if (size === '4x6') {
      // Restore original defaults for 4×6
      setPrintSettings((s) => ({
        ...s,
        paperSize: size,
        paperWidth: 812,
        paperHeight: 1218,
        qrCodeSize: 6,
        detailsFontSize: 24,
      }));
    } else {
      // 6×4: original defaults
      setPrintSettings((s) => ({
        ...s,
        paperSize: size,
        paperWidth: 1218,
        paperHeight: 812,
        qrCodeSize: 6,
        detailsFontSize: 24,
      }));
    }
  };

  const handleOrientationChange = (orientation: 'horizontal' | 'vertical') => {
    const s = printSettings;
    let newWidth = s.paperWidth;
    let newHeight = s.paperHeight;
    if (s.paperSize === '50mm * 25mm') {
      newWidth = orientation === 'horizontal' ? 199 : 398;
      newHeight = orientation === 'horizontal' ? 398 : 199;
    } else if (s.paperSize === '50mm * 70mm') {
      newWidth = orientation === 'horizontal' ? 558 : 398;
      newHeight = orientation === 'horizontal' ? 398 : 558;
    } else {
      const max = Math.max(s.paperWidth, s.paperHeight);
      const min = Math.min(s.paperWidth, s.paperHeight);
      newWidth = orientation === 'horizontal' ? max : min;
      newHeight = orientation === 'horizontal' ? min : max;
    }
    setPrintSettings((prev) => ({ ...prev, orientation, paperWidth: newWidth, paperHeight: newHeight }));
  };

  const executePrintWithSettings = async () => {
    if (printSelectedIds.length === 0) {
      toast.error("Select at least one container to print");
      return;
    }
    const toPrint = printModalContainers.filter((c) => printSelectedIds.includes(c._id));
    if (toPrint.length === 0) {
      toast.error("No containers selected");
      return;
    }
    setShowPrintModal(false);
    setIsPrinting(true);
    const toastId = toast.loading("Connecting to printer...");
    try {
      if (!isQZLoaded()) {
        toast.error("QZ Tray script not loaded. Please wait and try again.", { id: toastId });
        return;
      }
      const connection = await connectQZ();
      if (!connection.isConnected) {
        toast.error(connection.error || "QZ Tray not connected", { id: toastId });
        return;
      }
      toast.loading("Detecting printer...", { id: toastId });
      const defaultPrinter = await getDefaultPrinter();
      if (!defaultPrinter) {
        toast.error("No printer found. Set a default printer in system settings.", { id: toastId });
        return;
      }
      const payload = toPrint.map((c) => ({ barcode: c.barcode, containerName: c.containerName ?? c.barcode }));
      const customSettings = {
        paperWidth: printSettings.paperWidth,
        paperHeight: printSettings.paperHeight,
        orientation: printSettings.orientation,
        labelsPerPage: printSettings.labelsPerPage,
        columnsPerRow: printSettings.columnsPerRow,
        firstLabelTopMargin: printSettings.firstLabelTopMargin,
        qrCodeSize: printSettings.qrCodeSize,
        detailsFontSize: printSettings.detailsFontSize,
      };
      const result = await printContainerLabels(payload, { customSettings });
      toast.dismiss(toastId);
      if (result.success) {
        toast.success(`Printed ${result.printed} container label(s)`);
      } else {
        toast.error(result.error || "Print failed");
      }
    } catch (err) {
      toast.dismiss(toastId);
      toast.error(err instanceof Error ? err.message : "Print failed");
    } finally {
      setIsPrinting(false);
    }
  };

  return (
    <div className="main-content !p-[10px]">
      <Seo title="Containers Master" />
      <Toaster position="top-right" />
      <QZTrayLoader />
      <QZTrayStatus />
      <QZTrayUntrustedWarning />
      <QZTrayRequestBlocked />

      <div className="bg-white shadow-sm border border-gray-100 overflow-hidden mx-0">
        <div className="p-[10px]">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2">
              <div className="w-[3px] h-5 bg-purple-600 rounded-full"></div>
              <h1 className="text-sm font-bold text-gray-800">Containers Master</h1>
              <span className="bg-gray-100 text-gray-500 text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm">
                {totalResults}
              </span>
              <HelpIcon
                title="Containers Master"
                content={
                  <div>
                    <p className="mb-2">Manage containers. Create containers and filter by status.</p>
                    <p className="text-sm text-gray-600">Use filters by status, search by barcode, and add/edit/delete from the table or side panel.</p>
                  </div>
                }
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <input
                  type="text"
                  className="bg-white border border-gray-200 pl-8 pr-3 py-1.5 text-[11px] rounded focus:ring-0 focus:border-purple-300 w-48 min-w-[120px] placeholder:text-gray-400 transition-all font-medium"
                  placeholder="Search barcode..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <i className="ri-search-line absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs"></i>
              </div>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus((e.target.value || "") as ContainerStatus | "")}
                className="bg-white border border-gray-200 text-[#495057] text-[11px] font-medium rounded px-3 py-1.5 pr-8 focus:ring-0 focus:border-gray-300 appearance-none cursor-pointer"
              >
                <option value="">All status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
              <select
                value={filterType}
                onChange={(e) => setFilterType((e.target.value || "") as ContainerType | "")}
                className="bg-white border border-gray-200 text-[#495057] text-[11px] font-medium rounded px-3 py-1.5 pr-8 focus:ring-0 focus:border-gray-300 appearance-none cursor-pointer"
              >
                <option value="">All types</option>
                <option value="bag">Bag</option>
                <option value="bigContainer">Big Container</option>
                <option value="container">Container</option>
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-white border border-gray-200 text-[#495057] text-[11px] font-medium rounded px-3 py-1.5 pr-8 focus:ring-0 focus:border-gray-300 appearance-none cursor-pointer"
              >
                <option value="createdAt">Sort: Created</option>
                <option value="status">Sort: Status</option>
              </select>
              <div className="relative group">
                <select
                  value={limit}
                  onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}
                  className="bg-white border border-gray-200 text-[#495057] text-[11px] font-medium rounded px-3 py-1.5 pr-8 focus:ring-0 focus:border-gray-300 appearance-none cursor-pointer"
                >
                  <option value={10}>Show 10</option>
                  <option value={50}>Show 50</option>
                  <option value={100}>Show 100</option>
                  <option value={500}>Show 500</option>
                </select>
                <i className="ri-arrow-down-s-line absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs pointer-events-none"></i>
              </div>
              {selectedIds.length > 0 && (
                <>
                  <button
                    type="button"
                    className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold rounded border bg-purple-50 text-purple-600 border-purple-200 hover:bg-purple-100 shadow-sm"
                    onClick={openPrintModal}
                    disabled={isPrinting}
                  >
                    <i className="ri-printer-line text-xs"></i>
                    Print ({selectedIds.length})
                  </button>
                  <button
                    type="button"
                    className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold rounded border bg-red-50 text-red-600 border-red-100 hover:bg-red-100 shadow-sm"
                    onClick={handleBulkDelete}
                    disabled={isLoading}
                  >
                    <i className="ri-delete-bin-line text-xs"></i>
                    Delete ({selectedIds.length})
                  </button>
                </>
              )}
              {/* Reset Active button - commented out
              <button
                type="button"
                onClick={() => setShowResetConfirm(true)}
                disabled={resettingActive || isLoading}
                className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold rounded border bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100 shadow-sm disabled:opacity-50"
              >
                {resettingActive ? <i className="ri-loader-4-line text-xs animate-spin"></i> : <i className="ri-refresh-line text-xs"></i>}
                Reset Active
              </button>
              */}
              <button
                type="button"
                onClick={() => setBulkModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold rounded border bg-white text-purple-700 border-purple-200 hover:bg-purple-50 transition-colors shadow-sm"
              >
                <i className="ri-stack-line text-xs" aria-hidden />
                Bulk Create
              </button>
              <button
                type="button"
                onClick={openAddModal}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 text-white text-[11px] font-bold rounded hover:bg-purple-700 transition-colors shadow-sm"
              >
                <i className="ri-add-line text-xs"></i>
                Add Container
              </button>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto min-h-[300px]">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mb-4 opacity-50"></div>
              <p className="text-[10px] text-gray-400 font-bold tracking-[0.2em] uppercase">Loading Data</p>
            </div>
          ) : rows.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                <i className="ri-inbox-line text-xl text-gray-200"></i>
              </div>
              <h3 className="text-xs font-bold text-gray-400 mb-1">DATA EMPTY</h3>
              <button
                type="button"
                onClick={openAddModal}
                className="mt-3 flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 text-white text-[11px] font-bold rounded hover:bg-purple-700 transition-colors shadow-sm"
              >
                <i className="ri-add-line text-xs"></i> Add First Container
              </button>
            </div>
          ) : (
            <table className="w-full border-collapse border border-gray-200">
              <thead>
                <tr className="bg-gray-50/30">
                  <th className="pl-[10px] pr-1 py-3 text-left w-10 border border-gray-200">
                    <input type="checkbox" checked={selectAll} onChange={handleSelectAll} className="rounded border-gray-200 text-purple-600 focus:ring-0 h-3.5 w-3.5" />
                  </th>
                  <th className="px-1.5 py-3 text-left text-[11px] font-bold text-[#495057] uppercase tracking-wider border border-gray-200">Barcode</th>
                  <th className="px-1.5 py-3 text-left text-[11px] font-bold text-[#495057] uppercase tracking-wider border border-gray-200">Name</th>
                  <th className="px-1.5 py-3 text-left text-[11px] font-bold text-[#495057] uppercase tracking-wider border border-gray-200">Type</th>
                  <th className="px-1.5 py-3 text-left text-[11px] font-bold text-[#495057] uppercase tracking-wider border border-gray-200">Tear Weight</th>
                  <th className="px-1.5 py-3 text-left text-[11px] font-bold text-[#495057] uppercase tracking-wider border border-gray-200">Status</th>
                  <th className="px-1.5 py-3 text-left text-[11px] font-bold text-[#495057] uppercase tracking-wider border border-gray-200">Created</th>
                  <th className="px-1.5 py-3 text-right pr-[10px] text-[11px] font-bold text-[#495057] uppercase tracking-wider border border-gray-200">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row._id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="pl-[10px] pr-1 py-2.5 border border-gray-200">
                      <input type="checkbox" checked={selectedIds.includes(row._id)} onChange={() => handleRowSelect(row._id)} className="rounded border-gray-200 text-purple-600 focus:ring-0 h-3.5 w-3.5" />
                    </td>
                    <td className="px-1.5 py-2.5 text-[12px] font-medium text-gray-900 border border-gray-200">{row.barcode}</td>
                    <td className="px-1.5 py-2.5 text-[12px] font-medium text-gray-600 border border-gray-200">{row.containerName ?? "-"}</td>
                    <td className="px-1.5 py-2.5 text-[12px] font-medium text-gray-600 border border-gray-200">
                      {row.type ? (
                        <span className="inline-flex px-1.5 py-0.5 text-[9px] font-bold rounded uppercase tracking-tight bg-blue-50 text-blue-700">
                          {row.type}
                        </span>
                      ) : "-"}
                    </td>
                    <td className="px-1.5 py-2.5 text-[12px] font-medium text-gray-600 border border-gray-200">{row.tearWeight != null ? row.tearWeight : "-"}</td>
                    <td className="px-1.5 py-2.5 border border-gray-200">
                      <span className={`inline-flex px-1.5 py-0.5 text-[9px] font-bold rounded uppercase tracking-tight ${row.status === "Active" ? "bg-emerald-100 text-emerald-800" : "bg-gray-100 text-gray-600"}`}>
                        {row.status}
                      </span>
                    </td>
                    <td className="px-1.5 py-2.5 text-[12px] font-medium text-gray-600 border border-gray-200">
                      {row.createdAt ? new Date(row.createdAt).toLocaleDateString() : "-"}
                    </td>
                    <td className="px-1.5 py-2.5 text-right pr-[10px] border border-gray-200">
                      <div className="flex items-center justify-end gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                        {hasActiveItems(row) && (
                          <button
                            type="button"
                            onClick={async () => {
                              setActiveItemsContainer(row);
                              setShowActiveItemsDrawer(true);
                              setActiveItemsDrawerLoading(true);
                              try {
                                const data = await containersMasterService.getWithArticles(row._id);
                                setActiveItemsContainer(data);
                              } catch (e) {
                                toast.error(e instanceof Error ? e.message : "Failed to load active items");
                                setShowActiveItemsDrawer(false);
                                setActiveItemsContainer(null);
                              } finally {
                                setActiveItemsDrawerLoading(false);
                              }
                            }}
                            disabled={activeItemsDrawerLoading}
                            className="w-7 h-7 flex items-center justify-center bg-blue-50 text-blue-500 border border-blue-100 rounded hover:bg-blue-100 transition-colors disabled:opacity-50"
                            title="View active items"
                          >
                            <i className="ri-eye-line text-xs"></i>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setLogsContainer(row)}
                          className="w-7 h-7 flex items-center justify-center bg-purple-50 text-purple-600 border border-purple-100 rounded hover:bg-purple-100 transition-colors"
                          title="View container logs"
                          aria-label={`View logs for container ${row.containerName || row.barcode}`}
                        >
                          <i className="ri-history-line text-xs" aria-hidden />
                        </button>
                        <button type="button" onClick={() => openEditModal(row)} className="w-7 h-7 flex items-center justify-center bg-emerald-50 text-emerald-400 border border-emerald-100 rounded hover:bg-emerald-100 transition-colors" title="Edit">
                          <i className="ri-pencil-line text-xs"></i>
                        </button>
                        <button
                          type="button"
                          onClick={() => openResetContainerModal(row)}
                          disabled={resettingContainerId === row._id}
                          className="w-7 h-7 flex items-center justify-center bg-amber-50 text-amber-600 border border-amber-100 rounded hover:bg-amber-100 transition-colors disabled:opacity-50"
                          title="Reset container — clears active floor and items"
                          aria-label={`Reset container ${row.barcode}`}
                        >
                          {resettingContainerId === row._id ? (
                            <i className="ri-loader-4-line text-xs animate-spin" aria-hidden />
                          ) : (
                            <i className="ri-restart-line text-xs" aria-hidden />
                          )}
                        </button>
                        {/* Delete icon in action - commented out
                        <button type="button" onClick={() => handleDelete(row._id)} disabled={deletingId === row._id} className="w-7 h-7 flex items-center justify-center bg-red-50 text-red-400 border border-red-100 rounded hover:bg-red-100 transition-colors" title="Delete">
                          {deletingId === row._id ? <i className="ri-loader-4-line text-xs animate-spin"></i> : <i className="ri-delete-bin-line text-xs"></i>}
                        </button>
                        */}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {!isLoading && totalResults > 0 && (
          <div className="p-[10px] pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 bg-white">
            <div className="text-[11px] font-medium text-[#495057] tracking-tight">
              Showing <span>{totalResults === 0 ? 0 : (page - 1) * limit + 1} to {Math.min(page * limit, totalResults)}</span> of <span>{totalResults}</span> entries <span className="ml-1 opacity-50">→</span>
            </div>
            <div className="flex items-center">
              <button onClick={() => setPage((p) => Math.max(p - 1, 1))} disabled={page === 1} className="px-3 py-1.5 text-[11px] font-bold text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors">Prev</button>
              <div className="flex items-center gap-1 mx-2">
                {getPagination(page, totalPages).map((p, idx) =>
                  p === "..." ? (
                    <span key={`ellipsis-${idx}`} className="text-gray-300 text-[10px]">...</span>
                  ) : (
                    <button key={p} onClick={() => setPage(Number(p))} className={`w-7 h-7 flex items-center justify-center text-[11px] font-bold rounded transition-all ${page === p ? "bg-purple-600 text-white shadow-md" : "text-gray-400 hover:bg-gray-50"}`}>
                      {p}
                    </button>
                  )
                )}
              </div>
              <button onClick={() => setPage((p) => Math.min(p + 1, totalPages))} disabled={page === totalPages} className="px-3 py-1.5 text-[11px] font-bold text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors">Next</button>
            </div>
          </div>
        )}
      </div>

      {/* Side modal: Add / Edit */}
      <BulkCreateContainersModal
        isOpen={bulkModalOpen}
        onClose={() => setBulkModalOpen(false)}
        onSuccess={fetchList}
      />
      {sideModalOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" aria-modal="true">
          <div className="absolute inset-0 bg-black/50" onClick={closeModal} />
          <div className="relative w-full max-w-md bg-white shadow-xl flex flex-col h-full overflow-hidden">
            <div className="flex justify-between items-center p-[10px] border-b border-gray-200">
              <h2 className="text-sm font-bold text-gray-800">{editingContainer ? "Edit Container" : "Add Container"}</h2>
              <button type="button" onClick={closeModal} className="text-gray-500 hover:text-gray-700 p-1">
                <i className="ri-close-line text-lg"></i>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-[10px] flex flex-col gap-4 flex-1 overflow-auto">
              {editingContainer && (
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Barcode</label>
                  <p className="text-[12px] font-medium text-gray-900 bg-gray-50 px-3 py-2 rounded border border-gray-200">{editingContainer.barcode}</p>
                </div>
              )}
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Container Name</label>
                <input type="text" value={formContainerName} onChange={(e) => setFormContainerName(e.target.value)} placeholder="Optional name" className="w-full bg-white border border-gray-200 text-[12px] font-medium rounded px-3 py-2 focus:ring-0 focus:border-purple-300" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Type</label>
                <select value={formType} onChange={(e) => setFormType(e.target.value as ContainerType)} className="w-full bg-white border border-gray-200 text-[12px] font-medium rounded px-3 py-2 focus:ring-0 focus:border-purple-300">
                  <option value="bag">Bag</option>
                  <option value="bigContainer">Big Container</option>
                  <option value="container">Container</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Tear Weight</label>
                <input type="number" step="0.001" value={formTearWeight} onChange={(e) => setFormTearWeight(e.target.value)} placeholder="e.g. 0.412" className="w-full bg-white border border-gray-200 text-[12px] font-medium rounded px-3 py-2 focus:ring-0 focus:border-purple-300" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Status</label>
                <select value={formStatus} onChange={(e) => setFormStatus(e.target.value as ContainerStatus)} className="w-full bg-white border border-gray-200 text-[12px] font-medium rounded px-3 py-2 focus:ring-0 focus:border-purple-300">
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div className="mt-auto flex gap-2 pt-4 border-t border-gray-100">
                <button type="button" onClick={closeModal} className="flex-1 px-3 py-1.5 bg-white border border-gray-200 text-[11px] font-bold rounded hover:bg-gray-50">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="flex-1 px-3 py-1.5 bg-purple-600 text-white text-[11px] font-bold rounded hover:bg-purple-700 disabled:opacity-50">
                  {saving ? <i className="ri-loader-4-line animate-spin inline-block"></i> : editingContainer ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ContainerLogsDrawer container={logsContainer} onClose={() => setLogsContainer(null)} />

      {/* Active Items drawer */}
      {showActiveItemsDrawer && activeItemsContainer && (
        <div className="fixed inset-0 z-50 flex justify-end" aria-modal="true">
          <div className="absolute inset-0 bg-black/50" onClick={() => { setShowActiveItemsDrawer(false); setActiveItemsContainer(null); }} />
          <div className="relative w-full max-w-md bg-white shadow-xl flex flex-col h-full overflow-hidden">
            <div className="flex justify-between items-center p-[10px] border-b border-gray-200">
              <h2 className="text-sm font-bold text-gray-800">Active Items — {activeItemsContainer.containerName ?? activeItemsContainer.barcode}</h2>
              <button type="button" onClick={() => { setShowActiveItemsDrawer(false); setActiveItemsContainer(null); }} className="text-gray-500 hover:text-gray-700 p-1">
                <i className="ri-close-line text-lg"></i>
              </button>
            </div>
            <div className="p-[10px] flex-1 overflow-auto">
              {activeItemsDrawerLoading ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mb-4 opacity-50"></div>
                  <p className="text-[10px] text-gray-400 font-bold tracking-[0.2em] uppercase">Loading active items</p>
                </div>
              ) : (
                <>
                  <div className="mb-3">
                    <span className="text-[11px] font-bold text-gray-600">Active floor:</span>
                    <span className="ml-2 text-[12px] text-gray-900">{activeItemsContainer.activeFloor || "—"}</span>
                  </div>
                  {(activeItemsContainer.activeItems && activeItemsContainer.activeItems.length > 0) ? (
                    <div className="space-y-3">
                      <h4 className="text-[11px] font-bold text-gray-700 uppercase">activeItems</h4>
                      <div className="overflow-x-auto border border-gray-200 rounded">
                        <table className="w-full text-[11px]">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-2 py-1.5 text-left font-bold">Article</th>
                              <th className="px-2 py-1.5 text-right font-bold">Qty</th>
                            </tr>
                          </thead>
                          <tbody>
                            {activeItemsContainer.activeItems.map((item, idx) => (
                              <tr key={idx} className="border-t border-gray-100">
                                <td className="px-2 py-1.5 text-gray-800">
                                  {typeof item.article === "object" && item.article
                                    ? (item.article as { articleNumber?: string }).articleNumber ?? (item.article as { id?: string }).id ?? "-"
                                    : String(item.article)}
                                </td>
                                <td className="px-2 py-1.5 text-right font-medium">{item.quantity ?? 0}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                  <details className="border border-gray-200 rounded p-2 bg-gray-50/50">
                    <summary className="text-[11px] font-bold text-gray-600 cursor-pointer">Raw JSON</summary>
                    <pre className="mt-2 text-[10px] text-gray-700 overflow-x-auto whitespace-pre-wrap break-all">{JSON.stringify(activeItemsContainer.activeItems, null, 2)}</pre>
                  </details>
                </div>
              ) : activeItemsContainer.activeArticle ? (
                <div className="space-y-2">
                  <h4 className="text-[11px] font-bold text-gray-700 uppercase">activeArticle (legacy)</h4>
                  <pre className="text-[11px] text-gray-800 bg-gray-50 p-3 rounded border border-gray-200 overflow-x-auto">{JSON.stringify(activeItemsContainer.activeArticle, null, 2)}</pre>
                </div>
              ) : (
                <p className="text-[12px] text-gray-500">No active items.</p>
              )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Single container reset — typed confirmation */}
      {resetContainerTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="presentation"
          onClick={(e) => e.target === e.currentTarget && closeResetContainerModal()}
        >
          <div
            className="bg-white rounded-lg shadow-xl max-w-md w-full p-5"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-one-container-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="reset-one-container-title" className="text-sm font-bold text-gray-800 mb-1">
              Reset container
            </h3>
            <p className="text-[12px] text-gray-600 mb-2">
              This clears <strong>active floor</strong> and <strong>active items</strong> for{" "}
              <span className="font-mono">{resetContainerTarget.barcode}</span>
              {resetContainerTarget.containerName ? ` (${resetContainerTarget.containerName})` : ""}.
            </p>
            <p className="text-[11px] font-bold text-amber-800 mb-2">
              Type <span className="font-mono">{SINGLE_CONTAINER_RESET_CONFIRM_PHRASE}</span> to confirm.
            </p>
            <label htmlFor="reset-container-confirm-input" className="sr-only">
              Confirmation text — type {SINGLE_CONTAINER_RESET_CONFIRM_PHRASE}
            </label>
            <input
              id="reset-container-confirm-input"
              type="text"
              autoComplete="off"
              value={resetContainerConfirmInput}
              onChange={(e) => setResetContainerConfirmInput(e.target.value)}
              placeholder={SINGLE_CONTAINER_RESET_CONFIRM_PHRASE}
              className="w-full border border-gray-200 rounded px-3 py-2 text-[12px] mb-4 focus:ring-0 focus:border-amber-400"
              aria-describedby="reset-one-container-hint"
            />
            <p id="reset-one-container-hint" className="text-[11px] text-gray-500 -mt-2 mb-4">
              This cannot be undone from this screen — inventory records elsewhere are unchanged.
            </p>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={closeResetContainerModal}
                className="px-3 py-1.5 bg-white border border-gray-200 text-[11px] font-bold rounded hover:bg-gray-50"
                disabled={!!resettingContainerId}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmedResetOneContainer}
                disabled={
                  !!resettingContainerId ||
                  resetContainerConfirmInput.trim().toUpperCase() !== SINGLE_CONTAINER_RESET_CONFIRM_PHRASE
                }
                className="px-3 py-1.5 bg-amber-600 text-white text-[11px] font-bold rounded hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {resettingContainerId === resetContainerTarget._id ? (
                  <span className="inline-flex items-center gap-1">
                    <i className="ri-loader-4-line animate-spin" aria-hidden />
                    Resetting…
                  </span>
                ) : (
                  "Reset container"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Active confirmation */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg shadow-xl max-w-sm w-full mx-4 p-5">
            <h3 className="text-sm font-bold text-gray-800 mb-2">Reset Active</h3>
            <p className="text-[12px] text-gray-600 mb-4">
              All containers will be reset. Are you sure you want to do this?
            </p>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="px-3 py-1.5 bg-white border border-gray-200 text-[11px] font-bold rounded hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResetActive}
                disabled={resettingActive}
                className="px-3 py-1.5 bg-amber-600 text-white text-[11px] font-bold rounded hover:bg-amber-700 disabled:opacity-50"
              >
                {resettingActive ? <i className="ri-loader-4-line animate-spin inline-block"></i> : "Yes, reset"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Print Settings Modal */}
      {showPrintModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Print Container Labels</h3>
                <p className="text-sm text-purple-600 font-medium mt-0.5">
                  {printSelectedIds.length} of {printModalContainers.length} selected
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPrintModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Select containers to print */}
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-gray-700 uppercase">Containers to print</h4>
                <div className="flex flex-wrap gap-2 mb-2">
                  <button
                    type="button"
                    onClick={() => setPrintSelectedIds(printModalContainers.map((c) => c._id))}
                    className="text-xs px-2 py-1 text-purple-700 bg-purple-50 border border-purple-200 rounded hover:bg-purple-100"
                  >
                    Select all
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrintSelectedIds([])}
                    className="text-xs px-2 py-1 text-gray-700 bg-gray-100 border border-gray-300 rounded hover:bg-gray-200"
                  >
                    Deselect all
                  </button>
                </div>
                <div className="max-h-48 overflow-y-auto border border-gray-200 rounded-md p-2 bg-gray-50/50">
                  <div className="flex flex-col gap-1">
                    {printModalContainers.map((c) => {
                      const isSelected = printSelectedIds.includes(c._id);
                      return (
                        <label key={c._id} className="flex items-center gap-2 py-1 px-2 rounded hover:bg-white cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {
                              setPrintSelectedIds((prev) =>
                                isSelected ? prev.filter((id) => id !== c._id) : [...prev, c._id]
                              );
                            }}
                            className="w-4 h-4 text-purple-600 focus:ring-purple-500 rounded"
                          />
                          <span className="text-sm font-mono text-gray-800">{c.barcode}</span>
                          {c.containerName && (
                            <span className="text-xs text-gray-500 truncate max-w-[180px]">{c.containerName}</span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Paper Settings */}
              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-gray-700 uppercase">Paper Settings</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Paper Size</label>
                    <div className="flex flex-col gap-2">
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="radio"
                          name="paperSize"
                          value="4x6"
                          checked={printSettings.paperSize === '4x6'}
                          onChange={() => handlePaperSizeChange('4x6')}
                          className="w-4 h-4 text-purple-600 focus:ring-purple-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">4&quot; × 6&quot;</span>
                      </label>
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="radio"
                          name="paperSize"
                          value="6x4"
                          checked={printSettings.paperSize === '6x4'}
                          onChange={() => handlePaperSizeChange('6x4')}
                          className="w-4 h-4 text-purple-600 focus:ring-purple-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">6&quot; × 4&quot;</span>
                      </label>
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="radio"
                          name="paperSize"
                          value="50mm * 70mm"
                          checked={printSettings.paperSize === '50mm * 70mm'}
                          onChange={() => handlePaperSizeChange('50mm * 70mm')}
                          className="w-4 h-4 text-purple-600 focus:ring-purple-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">50mm × 70mm</span>
                      </label>
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="radio"
                          name="paperSize"
                          value="50mm * 25mm"
                          checked={printSettings.paperSize === '50mm * 25mm'}
                          onChange={() => handlePaperSizeChange('50mm * 25mm')}
                          className="w-4 h-4 text-purple-600 focus:ring-purple-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">50mm × 25mm</span>
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Orientation</label>
                    <div className="flex flex-col gap-2">
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="radio"
                          name="orientation"
                          value="vertical"
                          checked={printSettings.orientation === 'vertical'}
                          onChange={() => handleOrientationChange('vertical')}
                          className="w-4 h-4 text-purple-600 focus:ring-purple-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Vertical</span>
                      </label>
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="radio"
                          name="orientation"
                          value="horizontal"
                          checked={printSettings.orientation === 'horizontal'}
                          onChange={() => handleOrientationChange('horizontal')}
                          className="w-4 h-4 text-purple-600 focus:ring-purple-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Horizontal</span>
                      </label>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Labels per page</label>
                    <select
                      value={printSettings.labelsPerPage}
                      onChange={(e) => setPrintSettings((s) => ({ ...s, labelsPerPage: parseInt(e.target.value) || 1 }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 text-sm"
                    >
                      <option value={1}>1</option>
                      <option value={2}>2</option>
                      <option value={3}>3</option>
                      <option value={4}>4</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">QR code size</label>
                    <input
                      type="number"
                      min={3}
                      max={12}
                      value={printSettings.qrCodeSize}
                      onChange={(e) => setPrintSettings((s) => ({ ...s, qrCodeSize: parseInt(e.target.value) || 6 }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name font size</label>
                    <input
                      type="number"
                      min={14}
                      max={48}
                      value={printSettings.detailsFontSize}
                      onChange={(e) => setPrintSettings((s) => ({ ...s, detailsFontSize: parseInt(e.target.value) || 24 }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowPrintModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executePrintWithSettings}
                disabled={printSelectedIds.length === 0}
                className="px-4 py-2 text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 disabled:opacity-50 rounded-md"
              >
                <i className="ri-printer-line mr-2"></i>
                Print with QZ Tray
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContainersMasterPage;
