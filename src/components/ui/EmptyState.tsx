import type { ReactNode } from "react";
import { Rule } from "./Rule";

export interface EmptyStateProps {
  message: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  message,
  action,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center gap-6 px-4 py-12 text-center ${className}`}
    >
      <Rule variant="ornament" className="max-w-xs" />
      <p className="t-reading max-w-[46ch] text-ink">{message}</p>
      {action ? <div>{action}</div> : null}
    </div>
  );
}
