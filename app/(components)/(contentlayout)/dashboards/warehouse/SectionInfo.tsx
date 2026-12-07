"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { SECTION_INFO, type SectionInfoId } from "./sectionInfoCopy";

interface SectionInfoProps {
  id: SectionInfoId;
}

/**
 * Info button. Opens a panel with what the section is and how the number is calculated.
 */
export default function SectionInfo({ id }: SectionInfoProps) {
  const info = SECTION_INFO[id];
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-gray-400 hover:bg-violet-50 hover:text-violet-700 focus:outline-none focus:ring-2 focus:ring-violet-500"
        aria-label={`What ${info.title} means and how it is calculated`}
      >
        <i className="ri-information-line text-base" aria-hidden="true" />
      </button>
      {open
        ? createPortal(
            <div className="fixed inset-0 z-[9998]">
              <button
                type="button"
                className="absolute inset-0 bg-black/30"
                aria-label="Close info"
                onClick={() => setOpen(false)}
              />
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
              >
                <header className="flex items-start justify-between gap-3 bg-violet-700 px-5 py-4 text-white">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wide text-violet-200">How this is calculated</p>
                    <h2 id={titleId} className="mt-1 text-lg font-semibold">{info.title}</h2>
                  </div>
                  <button
                    ref={closeRef}
                    type="button"
                    onClick={() => setOpen(false)}
                    className="rounded-lg p-2 text-white/80 hover:bg-white/10 hover:text-white"
                    aria-label="Close"
                  >
                    <i className="ri-close-line text-xl" aria-hidden="true" />
                  </button>
                </header>
                <div className="flex-1 overflow-y-auto px-5 py-5">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">What this shows</h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray-800">{info.about}</p>
                  <h3 className="mt-6 text-[11px] font-semibold uppercase tracking-wide text-gray-500">How we calculate it</h3>
                  <ul className="mt-3 space-y-2">
                    {info.how.map((line) => (
                      <li key={line} className="rounded-lg bg-gray-50 px-3 py-2 text-sm leading-relaxed text-gray-700">
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
