"use client";

import { useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import {
  whmsPickListBatches,
  type PickListBatchDetail,
} from "@/shared/services/whmsPickListBatchService";
import { printBatchBarcodes } from "./BatchBarcodePrint";
import {
  type BarcodePrintDestination,
  type BarcodePrintMode,
  type BatchBarcodeStyleOption,
} from "./BatchBarcodePrintModal";
import { groupBarcodeStyleOptions } from "./batchBarcodeStyleListUtils";

export interface UseBatchBarcodePrintArgs {
  batch: PickListBatchDetail;
  draftPicks: Record<string, number>;
  hasUnsavedPicks: boolean;
  onBatchUpdated: (batch: PickListBatchDetail) => void;
}

/**
 * Barcode print modal state for a pick-list batch (multipair collapsed to pair sku).
 * @param args - Batch, draft picks, and refresh callback
 */
export function useBatchBarcodePrint({
  batch,
  draftPicks,
  hasUnsavedPicks,
  onBatchUpdated,
}: UseBatchBarcodePrintArgs) {
  const [barcodeModalOpen, setBarcodeModalOpen] = useState(false);
  const [barcodeModalStyle, setBarcodeModalStyle] = useState<string | undefined>(undefined);
  const [barcodeAllowStyleSelection, setBarcodeAllowStyleSelection] = useState(false);
  const [barcodePrintBusy, setBarcodePrintBusy] = useState(false);

  const styleOptions = useMemo<BatchBarcodeStyleOption[]>(
    () =>
      groupBarcodeStyleOptions(
        (batch.items || []).map((item) => ({
          styleCode: item.styleCode,
          skuCode: item.skuCode,
          size: item.size,
          shade: item.shade,
          pickedQty: Number(draftPicks[item.itemKey] ?? item.pickedQty ?? 0),
        })),
      ),
    [batch.items, draftPicks],
  );

  const printedQtyByStyle = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of batch.barcodePrintHistory || []) {
      if (entry.styleCode) {
        map.set(entry.styleCode, (map.get(entry.styleCode) || 0) + Number(entry.quantity || 0));
      } else {
        for (const label of entry.labels || []) {
          if (!label.styleCode) continue;
          map.set(label.styleCode, (map.get(label.styleCode) || 0) + Number(label.quantity || 0));
        }
      }
    }
    return map;
  }, [batch.barcodePrintHistory]);

  const barcodeModalMaxQty = useMemo(() => {
    if (barcodeModalStyle) {
      const option = styleOptions.find((i) => i.styleCode === barcodeModalStyle);
      if (option) return Number(option.pickedQty || 0);
      const item = (batch.items || []).find(
        (i) => i.styleCode === barcodeModalStyle || i.skuCode === barcodeModalStyle,
      );
      return Number(draftPicks[item?.itemKey ?? ""] ?? item?.pickedQty ?? 0);
    }
    return styleOptions.reduce((sum, item) => sum + Number(item.pickedQty || 0), 0);
  }, [barcodeModalStyle, batch.items, draftPicks, styleOptions]);

  /**
   * Open barcode print modal for the whole batch or one style/pair code.
   * @param styleCode - Child style or multipair sku to lock; omit for batch-wide
   */
  const openBarcodeModal = (styleCode?: string) => {
    if (hasUnsavedPicks) {
      toast.error("Save picks before printing barcodes");
      return;
    }
    setBarcodeModalStyle(styleCode);
    setBarcodeAllowStyleSelection(!styleCode);
    setBarcodeModalOpen(true);
  };

  /**
   * Print barcodes then refresh batch history.
   */
  const handleBarcodePrintConfirm = async (
    mode: BarcodePrintMode,
    customQty?: number,
    selectedStyleCode?: string,
    remarks?: string,
    destination: BarcodePrintDestination = "qz",
  ) => {
    setBarcodePrintBusy(true);
    try {
      const result = await printBatchBarcodes(
        batch.id,
        mode,
        customQty,
        selectedStyleCode,
        remarks,
        destination,
      );
      if (!result) return;

      const refreshed = await whmsPickListBatches.get(batch.id);
      onBatchUpdated(refreshed);
      toast.success(
        `Printed ${result.quantity} barcode label${result.quantity === 1 ? "" : "s"}${
          selectedStyleCode ? ` for ${selectedStyleCode}` : ""
        }${destination === "qz" ? " via QZ Tray" : ""}`,
      );
      setBarcodeModalOpen(false);
    } finally {
      setBarcodePrintBusy(false);
    }
  };

  return {
    styleOptions,
    printedQtyByStyle,
    barcodeModalOpen,
    barcodeModalStyle,
    barcodeAllowStyleSelection,
    barcodeModalMaxQty,
    barcodePrintBusy,
    openBarcodeModal,
    handleBarcodePrintConfirm,
    closeBarcodeModal: () => setBarcodeModalOpen(false),
  };
}
