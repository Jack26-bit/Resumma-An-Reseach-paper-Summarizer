import type { ReactNode } from "react";

export type NoteVariant = "info" | "warning" | "error";

export interface NoteProps {
  variant?: NoteVariant;
  title?: string;
  children: ReactNode;
  className?: string;
}

const DEFAULT_TITLES: Record<NoteVariant, string> = {
  info: "Note",
  warning: "Warning",
  error: "Error",
};

const BORDER_CLASSES: Record<NoteVariant, string> = {
  info: "border-l-brass",
  warning: "border-l-brass",
  error: "border-l-oxblood",
};

const TITLE_CLASSES: Record<NoteVariant, string> = {
  info: "text-graphite",
  warning: "text-ink",
  error: "text-oxblood",
};

export function Note({
  variant = "info",
  title,
  children,
  className = "",
}: NoteProps) {
  const heading = title ?? DEFAULT_TITLES[variant];

  return (
    <aside
      role={variant === "error" ? "alert" : "note"}
      className={`border-l-[length:var(--rule-heavy)] pl-4 py-0.5 ${BORDER_CLASSES[variant]} ${className}`}
    >
      <p className={`t-label mb-1 ${TITLE_CLASSES[variant]}`}>{heading}</p>
      <div className="font-serif text-[1.0625rem] leading-[1.55] max-w-[68ch] text-ink">
        {children}
      </div>
    </aside>
  );
}
