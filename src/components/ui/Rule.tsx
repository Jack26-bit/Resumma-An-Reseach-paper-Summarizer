export type RuleVariant = "hairline" | "heavy" | "ornament";

export interface RuleProps {
  variant?: RuleVariant;
  className?: string;
}

export function Rule({ variant = "hairline", className = "" }: RuleProps) {
  if (variant === "heavy") {
    return (
      <hr
        className={`w-full border-0 border-t-[length:var(--rule-heavy)] border-ink ${className}`}
      />
    );
  }

  if (variant === "ornament") {
    return (
      <div
        role="separator"
        className={`flex w-full items-center gap-4 ${className}`}
      >
        <span
          aria-hidden="true"
          className="flex-1 border-t-[length:var(--rule-hairline)] border-rule"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 24 18"
          fill="none"
          className="h-[18px] w-6 shrink-0 text-brass"
        >
          {/* Aldus leaf / printer's fleuron */}
          <path
            d="M12 15.5C12 11.5 14.5 9.2 17.8 8.5C19.4 8.2 20.5 7 20.5 5.4C20.5 3.8 19.2 2.5 17.5 2.5C14.7 2.5 12.6 5.2 12 8.2C11.4 5.2 9.3 2.5 6.5 2.5C4.8 2.5 3.5 3.8 3.5 5.4C3.5 7 4.6 8.2 6.2 8.5C9.5 9.2 12 11.5 12 15.5Z"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12 15.5V16.8"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
        </svg>
        <span
          aria-hidden="true"
          className="flex-1 border-t-[length:var(--rule-hairline)] border-rule"
        />
      </div>
    );
  }

  return (
    <hr
      className={`w-full border-0 border-t-[length:var(--rule-hairline)] border-rule ${className}`}
    />
  );
}
