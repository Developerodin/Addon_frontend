"use client";

import React from "react";
import type { ContainerMaster } from "@/shared/services/containersMasterService";
import { VendorContainerScanLinesPanel } from "./VendorContainerScanLinesPanel";

type Props = {
  container: ContainerMaster;
  /** Reason the container cannot be used, or null when it can. */
  block: string | null;
  /** Floor the container will go to. */
  targetFloor: string;
};

/**
 * Tells the user if the scanned container can take the new article, and lists what is already inside.
 */
export function VendorContainerStageStatus({ container, block, targetFloor }: Props) {
  const itemCount = container.activeItems?.length ?? 0;

  return (
    <div className="space-y-2">
      <VendorContainerScanLinesPanel container={container} />
      {block ? (
        <p role="alert" className="text-red-700 font-semibold">
          {block}
        </p>
      ) : (
        <p role="status" className="text-emerald-800 font-semibold">
          {itemCount > 0
            ? `This article will be added for ${targetFloor}. The ${itemCount} ${itemCount === 1 ? "article" : "articles"} already in the container will stay.`
            : `Container is empty and ready for ${targetFloor}.`}
        </p>
      )}
    </div>
  );
}
