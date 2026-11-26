"use client";

import React, { useEffect, useState } from "react";

const lotInputCls =
  "mt-0.5 w-full px-2 py-1.5 text-xs border border-gray-500 rounded bg-white text-gray-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-600";

export interface VendorSavedInvoiceNumberEditorProps {
  lotIndex: number;
  lotNumber: string;
  saving?: boolean;
  onConfirmRename: (nextNumber: string) => Promise<void> | void;
}

/**
 * Edit a persisted goods-received invoice number, with an explicit confirm step.
 */
export function VendorSavedInvoiceNumberEditor({
  lotIndex,
  lotNumber,
  saving = false,
  onConfirmRename,
}: VendorSavedInvoiceNumberEditorProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(lotNumber);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (!editing) setDraft(lotNumber);
  }, [lotNumber, editing]);

  const trimmed = draft.trim();
  const unchanged = trimmed === lotNumber.trim();
  const canSave = Boolean(trimmed) && !unchanged && !saving;

  /**
   * Open the confirm popup once the new invoice number is valid.
   */
  const requestSave = () => {
    if (!canSave) return;
    setConfirmOpen(true);
  };

  /**
   * Persist the rename after the user confirms the box cascade.
   */
  const confirmSave = async () => {
    if (!canSave) return;
    try {
      await onConfirmRename(trimmed);
      setConfirmOpen(false);
      setEditing(false);
    } catch {
      setConfirmOpen(false);
    }
  };

  return (
    <div>
      <label className="text-[10px] font-medium text-gray-600" htmlFor={`gr-invoice-${lotIndex}`}>
        Invoice number
      </label>
      {editing ? (
        <div className="flex items-center gap-1.5 mt-0.5">
          <input
            id={`gr-invoice-${lotIndex}`}
            className={lotInputCls}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            aria-label={`Edit invoice ${lotIndex + 1} number`}
            disabled={saving}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                requestSave();
              }
              if (e.key === "Escape") {
                setEditing(false);
                setDraft(lotNumber);
                setConfirmOpen(false);
              }
            }}
          />
          <button
            type="button"
            onClick={requestSave}
            disabled={!canSave}
            className="shrink-0 px-2 py-1.5 text-[10px] font-bold rounded bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="Save invoice number"
          >
            {saving ? "Saving…" : "Save"}
          </button>
          <button
            type="button"
            onClick={() => {
              setEditing(false);
              setDraft(lotNumber);
              setConfirmOpen(false);
            }}
            disabled={saving}
            className="shrink-0 px-2 py-1.5 text-[10px] font-bold rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40"
            aria-label="Cancel invoice number edit"
          >
            Cancel
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-1.5 mt-0.5">
          <div
            id={`gr-invoice-${lotIndex}`}
            className="flex-1 px-2 py-1.5 text-xs text-gray-700 bg-gray-100 border border-gray-200 rounded"
          >
            {lotNumber || "—"}
          </div>
          <button
            type="button"
            onClick={() => {
              setDraft(lotNumber);
              setEditing(true);
            }}
            className="shrink-0 inline-flex items-center gap-1 px-2 py-1.5 text-[10px] font-bold rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
            aria-label={`Edit invoice ${lotIndex + 1} number`}
          >
            <i className="ri-pencil-line text-[11px]" aria-hidden />
            Edit
          </button>
        </div>
      )}

      {confirmOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`gr-invoice-confirm-title-${lotIndex}`}
        >
          <button
            type="button"
            className="absolute inset-0 bg-gray-900/40"
            aria-label="Dismiss confirm"
            disabled={saving}
            onClick={() => !saving && setConfirmOpen(false)}
          />
          <div className="relative w-full max-w-sm bg-white rounded-lg shadow-xl border border-gray-200 p-4">
            <h4
              id={`gr-invoice-confirm-title-${lotIndex}`}
              className="text-sm font-bold text-gray-900"
            >
              Confirm invoice number change
            </h4>
            <p className="mt-2 text-xs text-gray-600 leading-relaxed">
              Change invoice from <span className="font-bold text-gray-900">{lotNumber}</span> to{" "}
              <span className="font-bold text-gray-900">{trimmed}</span>? Boxes that already have
              this invoice number will be updated too.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                disabled={saving}
                className="px-3 py-1.5 text-[11px] font-bold rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void confirmSave()}
                disabled={saving}
                className="px-3 py-1.5 text-[11px] font-bold rounded bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-40"
              >
                {saving ? "Updating…" : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
