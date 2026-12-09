import type { ReactNode } from "react";

export const CONTROL_BASE_CLASSES =
  "w-full bg-surface text-ink placeholder:text-graphite/70 border border-rule rounded-[var(--radius-2)] px-3 py-2 font-sans text-[0.9375rem] leading-[1.5] transition-[border-color] duration-[var(--duration-fast)] ease-[var(--ease-in)] focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-2 focus-visible:border-ink disabled:opacity-50 disabled:cursor-not-allowed";

export function controlClassName(hasError?: boolean, extra?: string): string {
  return [CONTROL_BASE_CLASSES, hasError ? "border-oxblood" : "", extra ?? ""]
    .filter(Boolean)
    .join(" ");
}

export function fieldIds(id: string, hint?: string, error?: string) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  return { hintId, errorId, describedBy };
}

export interface FieldShellProps {
  htmlFor: string;
  label?: string;
  hint?: string;
  error?: string;
  hintId?: string;
  errorId?: string;
  children: ReactNode;
}

export function FieldShell({
  htmlFor,
  label,
  hint,
  error,
  hintId,
  errorId,
  children,
}: FieldShellProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <label htmlFor={htmlFor} className="t-label text-graphite">
          {label}
        </label>
      ) : null}
      {children}
      {hint && !error ? (
        <p id={hintId} className="text-[0.8125rem] leading-[1.4] text-graphite">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="text-[0.8125rem] leading-[1.4] text-oxblood"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
