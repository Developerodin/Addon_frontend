"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";

const MAX_MATCHES = 30;
const SHOW_ALL_UNDER = 40;

interface SalesOrderCategoryFilterProps {
  categories: string[];
  value: string;
  onChange: (value: string) => void;
}

/**
 * Searchable category picker. A long brand list stays in memory and only matching names render.
 */
export default function SalesOrderCategoryFilter({ categories, value, onChange }: SalesOrderCategoryFilterProps) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query), 250);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    /**
     * Closes the list when the pointer leaves the picker.
     */
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  const { matches, hiddenCount } = useMemo(() => {
    const needle = debouncedQuery.trim().toLowerCase();
    const source = needle
      ? categories.filter((name) => name.toLowerCase().includes(needle))
      : categories;
    return {
      matches: source.slice(0, MAX_MATCHES),
      hiddenCount: Math.max(0, source.length - MAX_MATCHES),
    };
  }, [categories, debouncedQuery]);

  const showList = open && (query.trim().length > 0 || categories.length <= SHOW_ALL_UNDER);

  return (
    <div ref={rootRef} className="relative min-w-[200px] flex-1">
      <label htmlFor={listId} className="!flex !flex-col items-stretch gap-1 w-full text-[11px] font-semibold text-[#495057]">
        <span>Category</span>
        <input
          id={listId}
          type="search"
          role="combobox"
          aria-expanded={open}
          aria-controls={`${listId}-list`}
          aria-autocomplete="list"
          value={open ? query : value}
          placeholder={value ? value : categories.length ? `All categories (${categories.length.toLocaleString("en-IN")})` : "All categories"}
          onFocus={() => {
            setQuery("");
            setOpen(true);
          }}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            if (!event.target.value) onChange("");
          }}
          className="block w-full h-8 !bg-white !border !border-[#adb5bd] text-[12px] !text-[#323251] rounded px-2 pr-7 focus:outline-none focus:!border-purple-600 focus:!ring-1 focus:!ring-purple-200"
        />
      </label>
      {value ? (
        <button
          type="button"
          className="absolute right-2 bottom-1.5 text-gray-400 hover:text-gray-700"
          onClick={() => {
            onChange("");
            setQuery("");
          }}
          aria-label="Clear category"
        >
          <i className="ri-close-line text-sm" aria-hidden="true" />
        </button>
      ) : null}
      {showList ? (
        <ul
          id={`${listId}-list`}
          role="listbox"
          aria-label="Categories"
          className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded border border-gray-200 bg-white shadow-lg"
        >
          <li>
            <button
              type="button"
              role="option"
              aria-selected={value === ""}
              className="w-full px-2 py-1.5 text-left text-[12px] hover:bg-purple-50"
              onClick={() => {
                onChange("");
                setQuery("");
                setOpen(false);
              }}
            >
              All categories
            </button>
          </li>
          {matches.length === 0 ? (
            <li className="px-2 py-2 text-[12px] text-gray-500">No category matches</li>
          ) : (
            matches.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  role="option"
                  aria-selected={value === name}
                  className={`w-full px-2 py-1.5 text-left text-[12px] hover:bg-purple-50 ${value === name ? "bg-purple-50 font-semibold" : ""}`}
                  onClick={() => {
                    onChange(name);
                    setQuery("");
                    setOpen(false);
                  }}
                >
                  {name}
                </button>
              </li>
            ))
          )}
          {debouncedQuery.trim() && hiddenCount > 0 ? (
            <li className="px-2 py-1.5 text-[10px] text-gray-400">Type more to narrow {hiddenCount.toLocaleString("en-IN")} other categories</li>
          ) : null}
        </ul>
      ) : open && categories.length > SHOW_ALL_UNDER ? (
        <p className="absolute z-20 mt-1 w-full rounded border border-gray-200 bg-white px-2 py-2 text-[12px] text-gray-500 shadow-lg">
          {categories.length.toLocaleString("en-IN")} categories. Type a name to pick one.
        </p>
      ) : null}
    </div>
  );
}
