import type { ReactNode } from "react";

export interface AiTextProps {
  children: ReactNode;
  as?: "span" | "p" | "div";
  className?: string;
}

/**
 * Wraps AI-synthesized explanation text with a dotted oxblood underline to distinguish it from paper claims.
 */
export function AiText({
  children,
  as: Component = "span",
  className = "",
}: AiTextProps) {
  return (
    <Component
      className={`underline decoration-oxblood decoration-dotted decoration-1 underline-offset-[4px] ${className}`}
    >
      {children}
    </Component>
  );
}
