"use client";

import { useEffect, useMemo, useState } from "react";
import {
  whmsPickListBatches,
  type PickListBatchBarcodeLabel,
} from "@/shared/services/whmsPickListBatchService";
import type { BatchBarcodeStyleOption } from "./batchBarcodeStyleListUtils";

/**
 * Load backend label counts so repeated child styles in a pack are counted correctly.
 */
export default function useBarcodeLabelOptions(
  open: boolean,
  batchId: string | undefined,
  styleOptions: BatchBarcodeStyleOption[],
) {
  const [labelState, setLabelState] = useState<{
    batchId: string;
    labels?: PickListBatchBarcodeLabel[];
    error?: boolean;
  } | null>(null);
  const needsServerLabels = Boolean(batchId && styleOptions.some((item) => item.isMultiPair));

  useEffect(() => {
    if (!open || !batchId || !needsServerLabels) return;
    let cancelled = false;
    setLabelState(null);
    void (async () => {
      try {
        const result = await whmsPickListBatches.barcodes(batchId);
        if (!cancelled) setLabelState({ batchId, labels: result.labels });
      } catch (error) {
        console.error("Failed to load barcode label quantities:", error);
        if (!cancelled) setLabelState({ batchId, error: true });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, batchId, needsServerLabels, styleOptions]);

  const labelsReady = !needsServerLabels || (labelState?.batchId === batchId && !labelState?.error);
  const selectableStyles = useMemo(() => {
    const options = styleOptions.filter((item) => Number(item.pickedQty) > 0);
    if (!needsServerLabels) return options;
    const labels = labelState?.batchId === batchId ? labelState?.labels : undefined;
    if (!labels) return [];
    return options
      .map((item) => {
        if (!item.isMultiPair) return item;
        const matching = labels.filter(
          (label) =>
            label.styleCode === item.styleCode &&
            String(label.size || "") === String(item.size || ""),
        );
        return {
          ...item,
          pickedQty: matching.reduce((sum, label) => sum + Number(label.quantity || 0), 0),
        };
      })
      .filter((item) => item.pickedQty > 0);
  }, [styleOptions, needsServerLabels, labelState, batchId]);

  const labelStatus = labelsReady
    ? ""
    : labelState?.error
      ? "Could not load barcode labels. Close this window and try again."
      : "Loading barcode labels…";

  return { selectableStyles, labelsReady, labelStatus };
}
