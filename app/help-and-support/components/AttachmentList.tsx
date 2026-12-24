'use client';

import React, { useCallback, useState } from 'react';
import { FileUploadService } from '@/shared/services/fileUploadService';
import type { TicketAttachment } from '@/shared/types/helpSupport';
import { attachmentIcon } from '../helpSupportConstants';
import AttachmentPreviewModal from './AttachmentPreviewModal';

interface AttachmentListProps {
  attachments?: TicketAttachment[];
  /** Compact variant for inline use inside comments. */
  compact?: boolean;
}

/**
 * Whether the attachment can be previewed as an image.
 * @param attachment Ticket or comment attachment
 * @returns True when mime type is an image and a URL exists
 */
function isImageAttachment(attachment: TicketAttachment): boolean {
  return Boolean(attachment.url) && (attachment.mimeType || '').startsWith('image/');
}

/**
 * Read-only list of ticket/comment attachments with preview + download links.
 */
export default function AttachmentList({ attachments, compact = false }: AttachmentListProps) {
  const [preview, setPreview] = useState<TicketAttachment | null>(null);

  /** Close the image preview modal. */
  const closePreview = useCallback(() => setPreview(null), []);

  /**
   * Open an image in the modal, or a non-image file in a new tab.
   * @param attachment Attachment to view
   */
  const handleView = (attachment: TicketAttachment) => {
    if (!attachment.url) return;
    if (isImageAttachment(attachment)) {
      setPreview(attachment);
      return;
    }
    window.open(attachment.url, '_blank', 'noopener,noreferrer');
  };

  if (!attachments || attachments.length === 0) return null;

  return (
    <>
      <ul className={compact ? 'mt-2 space-y-1' : 'grid gap-2 sm:grid-cols-2'}>
        {attachments.map((att, idx) => {
          const isImage = isImageAttachment(att);
          const fileLabel = att.fileName || 'attachment';
          return (
            <li
              key={`${att.key || att.url || att.fileName}-${idx}`}
              className="group flex items-center gap-2.5 rounded-lg border border-gray-200 bg-white px-2.5 py-2 transition hover:border-indigo-300 hover:shadow-sm"
            >
              {isImage && att.url ? (
                <button
                  type="button"
                  onClick={() => handleView(att)}
                  className="h-9 w-9 shrink-0 overflow-hidden rounded"
                  aria-label={`View ${fileLabel}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={att.url} alt="" className="h-9 w-9 object-cover" />
                </button>
              ) : (
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-gray-50 text-gray-500">
                  <i className={`${attachmentIcon(att.mimeType)} text-base`} aria-hidden />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-gray-700">{att.fileName || 'Attachment'}</p>
                <p className="text-[11px] text-gray-400">
                  {att.size ? FileUploadService.formatFileSize(att.size) : ''}
                </p>
              </div>
              {att.url && (
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleView(att)}
                    className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2 py-1 text-[11px] font-semibold text-gray-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600"
                    aria-label={`View ${fileLabel}`}
                  >
                    <i className="ri-eye-line" aria-hidden />
                    {!compact && 'View'}
                  </button>
                  <a
                    href={att.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    download={att.fileName}
                    className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2 py-1 text-[11px] font-semibold text-gray-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600"
                    aria-label={`Download ${fileLabel}`}
                  >
                    <i className="ri-download-2-line" aria-hidden />
                    {!compact && 'Download'}
                  </a>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <AttachmentPreviewModal attachment={preview} onClose={closePreview} />
    </>
  );
}
