'use client';

import React, { useEffect } from 'react';
import type { TicketAttachment } from '@/shared/types/helpSupport';

interface AttachmentPreviewModalProps {
  attachment: TicketAttachment | null;
  onClose: () => void;
}

/**
 * Full-size preview for a ticket image attachment.
 * @param attachment Currently previewed file, or null when closed
 * @param onClose Close handler for backdrop, Escape, and the close button
 */
export default function AttachmentPreviewModal({ attachment, onClose }: AttachmentPreviewModalProps) {
  useEffect(() => {
    if (!attachment) return undefined;
    /**
     * Close the preview when the user presses Escape.
     * @param event Keyboard event from the window listener
     */
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [attachment, onClose]);

  if (!attachment?.url) return null;

  const title = attachment.fileName || 'Attachment';

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Preview ${title}`}
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-xl bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-gray-200 px-4 py-3">
          <p className="truncate text-sm font-semibold text-gray-800">{title}</p>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
            aria-label="Close preview"
          >
            <i className="ri-close-line text-lg" aria-hidden />
          </button>
        </div>
        <div className="flex max-h-[calc(90vh-3.5rem)] items-center justify-center bg-gray-50 p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={attachment.url} alt={title} className="max-h-[calc(90vh-5.5rem)] max-w-full object-contain" />
        </div>
      </div>
    </div>
  );
}
