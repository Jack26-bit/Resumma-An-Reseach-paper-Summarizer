import { useId, type InputHTMLAttributes, type ReactNode } from "react";

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: ReactNode;
  hint?: string;
  error?: string;
}

export function Checkbox({
  label,
  hint,
  error,
  id,
  className = "",
  ...props
}: CheckboxProps) {
  const generatedId = useId();
  const checkboxId = id ?? generatedId;
  const hintId = hint ? `${checkboxId}-hint` : undefined;
  const errorId = error ? `${checkboxId}-error` : undefined;
  const describedBy =
    [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-start gap-2.5">
        <span className="relative mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center">
          <input
            id={checkboxId}
            type="checkbox"
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={describedBy}
            className={`peer h-4 w-4 cursor-pointer appearance-none rounded-[var(--radius-2)] border border-ink bg-surface transition-[background-color,border-color] duration-[var(--duration-fast)] ease-[var(--ease-in)] checked:border-oxblood checked:bg-oxblood focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
            {...props}
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 12 12"
            fill="none"
            className="pointer-events-none absolute h-3 w-3 text-bg opacity-0 transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-in)] peer-checked:opacity-100"
          >
            <path
              d="M2.5 6.25L5 8.75L9.5 3.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
          </svg>
        </span>
        {label ? (
          <label
            htmlFor={checkboxId}
            className="t-ui cursor-pointer select-none text-ink"
          >
            {label}
          </label>
        ) : null}
      </div>
      {hint && !error ? (
        <p
          id={hintId}
          className="pl-6 text-[0.8125rem] leading-[1.4] text-graphite"
        >
          {hint}
        </p>
      ) : null}
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="pl-6 text-[0.8125rem] leading-[1.4] text-oxblood"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
