import type { ButtonHTMLAttributes } from "react";

export interface RefNumeralProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** 1-based evidence number displayed as a mono superscript. */
  index: number;
  /** 1-based PDF page number, or null if unavailable. */
  page: number | null;
  /** Highlights the numeral in brass when its paired sidenote is hovered or selected. */
  active?: boolean;
}

/**
 * Interactive mono superscript reference numeral linking a summary claim to its marginal sidenote or source drawer.
 */
export function RefNumeral({
  index,
  page,
  active = false,
  type = "button",
  className = "",
  ...props
}: RefNumeralProps) {
  const pageLabel = page !== null ? `page ${page}` : "page unrecorded";

  return (
    <button
      type={type}
      aria-label={`Evidence ${index}, ${pageLabel}`}
      className={`t-numeral ml-0.5 inline-flex cursor-pointer items-center rounded-[var(--radius-2)] px-1 py-0.5 transition-colors duration-[var(--duration-fast)] ease-[var(--ease-in)] hover:text-brass focus-visible:text-brass focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-2 ${
        active ? "text-brass underline decoration-brass" : "text-oxblood"
      } ${className}`}
      {...props}
    >
      {index}
    </button>
  );
}
