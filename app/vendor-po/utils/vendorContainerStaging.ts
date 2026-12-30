import {
  getArticleIdFromActiveItem,
  getVendorFlowIdFromActiveItem,
  type ContainerActiveItem,
  type ContainerMaster,
} from "@/shared/services/containersMasterService";

/** Floor labels a vendor article can be staged to. Must match the backend `activeFloor` values. */
export type VendorStageFloorLabel =
  | "Branding"
  | "Re-Boarding"
  | "Final Checking"
  | "Dispatch"
  | "Warehouse Inward";

/**
 * Vendor flow id of one container row, from the plain id or the populated flow.
 * @param item - Container active item
 */
export function getVendorItemFlowId(item: ContainerActiveItem): string {
  return (
    item.vendorProductionFlowId?.trim() ||
    getVendorFlowIdFromActiveItem(item.vendorProductionFlow)
  );
}

/**
 * Explain why a container cannot take this vendor article, or return null when it can.
 * Same rule as the backend `getVendorStageBlock`: the container is empty, or it is already going
 * to the same floor and does not hold this article yet. The backend checks again on save.
 * @param container - Scanned container
 * @param flowId - Vendor production flow being staged
 * @param targetFloor - Floor the container will go to
 */
export function getVendorStageBlock(
  container: ContainerMaster,
  flowId: string,
  targetFloor: VendorStageFloorLabel,
): string | null {
  if (!container.barcode?.trim() && !container._id) {
    return "Container has no barcode or id.";
  }
  if (container.status !== "Active") {
    return "Container is not Active. Use another container.";
  }

  const items = container.activeItems ?? [];
  const currentFloor = container.activeFloor?.trim() ?? "";
  if (currentFloor && currentFloor !== targetFloor) {
    return `Container is assigned to ${currentFloor}, not ${targetFloor}. Use another container.`;
  }
  if (items.length > 0 && !currentFloor) {
    return "Container has items but no floor. Use another container.";
  }
  if (items.some((item) => getArticleIdFromActiveItem(item.article))) {
    return "Container has factory articles in it. Use another container.";
  }
  if (items.some((item) => getVendorItemFlowId(item) === flowId)) {
    return "This article is already in the container. Use another container.";
  }
  return null;
}
