import React from "react";

export type ShadeStatus = "active" | "inactive";

interface ShadeStatusSelectProps {
  /** Current shade orderability. */
  value: ShadeStatus;
  /** Called with the selected status. */
  onChange: (value: ShadeStatus) => void;
  /** Associates the visible label with the control. */
  id: string;
  /** Names the shade this control belongs to, for assistive tech. */
  shadeLabel: string;
  /** Compact table cell vs stacked form field. */
  compact?: boolean;
}

/**
 * Active / Inactive control for one brand shade row.
 * Inactive shades stay visible here so they can be turned back on.
 * @param props - Select props
 * @returns Status select
 */
const ShadeStatusSelect: React.FC<ShadeStatusSelectProps> = ({
  value,
  onChange,
  id,
  shadeLabel,
  compact = false,
}) => {
  const label = `Shade status for ${shadeLabel || "this shade"}`;

  return (
    <div className={compact ? "mt-2" : ""}>
      <label
        htmlFor={id}
        className={
          compact
            ? "block text-[10px] font-semibold uppercase tracking-wide text-gray-500 mb-1"
            : "form-label"
        }
      >
        Shade status
      </label>
      <select
        id={id}
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value === "inactive" ? "inactive" : "active")}
        className={compact ? "form-control form-control-sm" : "form-control"}
      >
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
      </select>
      {value === "inactive" && (
        <p className="mt-1 text-[10px] text-amber-800" role="status">
          Inactive shades cannot be selected on a purchase order.
        </p>
      )}
    </div>
  );
};

export default ShadeStatusSelect;
