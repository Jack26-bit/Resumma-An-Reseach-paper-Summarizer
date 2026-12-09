import { Fragment } from "react";

export interface ProgressLineProps {
  /** Ordered list of real processing stages, e.g. ["Uploading PDF", "Extracting text", "Summarizing"]. */
  stages: string[];
  /** 0-based index of the currently active stage. */
  current: number;
  /** Accessible name for the progressbar landmark. */
  label?: string;
  className?: string;
}

/**
 * Typeset progress indicator showing real processing stages in small caps above a brass hairline
 * that fills smoothly via transform: scaleX and announces stage transitions politely.
 */
export function ProgressLine({
  stages,
  current,
  label = "Progress",
  className = "",
}: ProgressLineProps) {
  const total = stages.length;
  const clamped = total > 0 ? Math.min(Math.max(current, 0), total - 1) : 0;
  const ratio =
    total > 0 ? Math.min(Math.max((current + 1) / total, 0), 1) : 0;
  const activeStage = stages[clamped] ?? "";

  return (
    <div className={`flex flex-col gap-2.5 ${className}`}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {stages.map((stage, idx) => {
          const isCurrent = idx === clamped;
          return (
            <Fragment key={`${stage}-${idx}`}>
              {idx > 0 ? (
                <li aria-hidden="true" className="t-mono text-graphite">
                  →
                </li>
              ) : null}
              <li
                aria-current={isCurrent ? "step" : undefined}
                className={`t-label ${
                  isCurrent ? "font-semibold text-ink" : "text-graphite"
                }`}
              >
                {stage}
              </li>
            </Fragment>
          );
        })}
      </ol>

      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={total > 0 ? 1 : 0}
        aria-valuemax={total}
        aria-valuenow={total > 0 ? clamped + 1 : 0}
        aria-valuetext={activeStage}
        className="relative h-[2px] w-full overflow-hidden bg-rule"
      >
        <div
          className="h-full w-full origin-left bg-brass transition-transform duration-[240ms] ease-[var(--ease-in)] motion-reduce:transition-none"
          style={{ transform: `scaleX(${ratio})` }}
        />
      </div>

      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {activeStage
          ? `Stage ${clamped + 1} of ${total}: ${activeStage}`
          : ""}
      </span>
    </div>
  );
}
