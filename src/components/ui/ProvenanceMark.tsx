export type ProvenanceVariant = "paper" | "ai";

export interface ProvenanceMarkProps {
  /** "paper" = solid verdigris square + upright small caps; "ai" = hollow oxblood square + italic small caps. */
  variant: ProvenanceVariant;
  className?: string;
}

/**
 * Marks whether a claim is directly stated in the paper ("paper") or synthesized as an explanation ("ai").
 * Colour is always paired with shape (solid vs hollow square), upright vs italic style, and explicit wording.
 */
export function ProvenanceMark({
  variant,
  className = "",
}: ProvenanceMarkProps) {
  if (variant === "paper") {
    return (
      <span
        className={`inline-flex items-center gap-2 whitespace-nowrap text-verdigris ${className}`}
      >
        <span
          aria-hidden="true"
          className="inline-block h-[9px] w-[9px] shrink-0 bg-verdigris"
        />
        <span className="t-label">FROM THE PAPER</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-2 whitespace-nowrap text-oxblood ${className}`}
    >
      <span
        aria-hidden="true"
        className="inline-block h-[9px] w-[9px] shrink-0 border border-oxblood bg-transparent"
      />
      <span className="t-label italic">AI EXPLANATION</span>
    </span>
  );
}
