import { ProvenanceMark } from "./ProvenanceMark";

export interface ProvenanceLegendProps {
  className?: string;
}

/**
 * Single-line editorial legend placed at the top of any view mixing paper claims and AI explanations.
 */
export function ProvenanceLegend({ className = "" }: ProvenanceLegendProps) {
  return (
    <div
      role="note"
      aria-label="Provenance legend"
      className={`flex flex-wrap items-center gap-x-6 gap-y-2 border-y-[length:var(--rule-hairline)] border-rule py-2.5 ${className}`}
    >
      <span className="inline-flex items-center gap-2">
        <ProvenanceMark variant="paper" />
        <span className="t-ui text-[0.875rem] text-graphite">
          — quoted verbatim with page reference
        </span>
      </span>
      <span className="inline-flex items-center gap-2">
        <ProvenanceMark variant="ai" />
        <span className="t-ui text-[0.875rem] text-graphite">
          — editorial synthesis, not a direct quote
        </span>
      </span>
    </div>
  );
}
