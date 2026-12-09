"use client";

import { AiText, Note, RefNumeral } from "@/components/ui";
import type { PaperSummary, SummaryPoint } from "@/lib/types";
import { SECTION_META } from "./sections";
import type { IndexedEvidence } from "./summary-utils";

export interface SummaryColumnProps {
  summary: PaperSummary;
  indexByPointId: Map<string, IndexedEvidence>;
  activeEvidenceIndex: number | null;
  onHighlightEvidence: (index: number | null) => void;
  onSelectEvidence: (entry: IndexedEvidence) => void;
  registerAnchorRef?: (index: number, node: HTMLElement | null) => void;
  registerNumeralRef?: (index: number, node: HTMLElement | null) => void;
}

function PointBody({
  point,
  evidenceEntry,
  activeEvidenceIndex,
  onHighlightEvidence,
  onSelectEvidence,
  registerNumeralRef,
  textClassName = "t-reading text-ink",
}: {
  point: SummaryPoint;
  evidenceEntry?: IndexedEvidence;
  activeEvidenceIndex: number | null;
  onHighlightEvidence: (index: number | null) => void;
  onSelectEvidence: (entry: IndexedEvidence) => void;
  registerNumeralRef?: (index: number, node: HTMLElement | null) => void;
  textClassName?: string;
}) {
  if (point.provenance === "ai") {
    return (
      <p className={textClassName}>
        <span
          aria-hidden="true"
          className="mr-2 inline-block h-[9px] w-[9px] shrink-0 border border-oxblood align-middle"
        />
        <span className="sr-only">AI explanation: </span>
        <AiText>{point.text}</AiText>
      </p>
    );
  }

  const isActive =
    evidenceEntry !== undefined && activeEvidenceIndex === evidenceEntry.index;

  return (
    <p
      className={textClassName}
      aria-describedby={
        evidenceEntry ? `sidenote-${evidenceEntry.index}` : undefined
      }
    >
      <span>{point.text}</span>
      {evidenceEntry ? (
        <span
          ref={(node) => {
            registerNumeralRef?.(evidenceEntry.index, node);
          }}
          className="inline-flex align-baseline"
        >
          <RefNumeral
            index={evidenceEntry.index}
            page={evidenceEntry.evidence.page}
            active={isActive}
            aria-describedby={`sidenote-${evidenceEntry.index}`}
            onMouseEnter={() => onHighlightEvidence(evidenceEntry.index)}
            onMouseLeave={() => onHighlightEvidence(null)}
            onFocus={() => onHighlightEvidence(evidenceEntry.index)}
            onBlur={() => onHighlightEvidence(null)}
            onClick={() => onSelectEvidence(evidenceEntry)}
          />
        </span>
      ) : null}
    </p>
  );
}

/**
 * Editorial reading column rendering TL;DR, the six structured sections,
 * Key terms definition list, Not reported omissions, and unverified-quote warnings.
 */
export function SummaryColumn({
  summary,
  indexByPointId,
  activeEvidenceIndex,
  onHighlightEvidence,
  onSelectEvidence,
  registerAnchorRef,
  registerNumeralRef,
}: SummaryColumnProps) {
  const sectionByKey = new Map(summary.sections.map((s) => [s.key, s]));
  const tldrEvidence = indexByPointId.get(summary.tldr.id);

  return (
    <div className="flex min-w-0 max-w-[68ch] flex-col gap-10">
      {summary.unverifiedCount > 0 ? (
        <Note
          variant="warning"
          title={
            summary.unverifiedCount === 1
              ? "Unverified quote"
              : "Unverified quotes"
          }
        >
          {summary.unverifiedCount === 1
            ? "1 quote could not be found in the PDF text. It is marked below."
            : `${summary.unverifiedCount} quotes could not be found in the PDF text. They are marked below.`}
        </Note>
      ) : null}

      {/* TL;DR */}
      <section
        id="sec-tldr"
        aria-labelledby="heading-tldr"
        className="scroll-mt-6"
      >
        <h2 id="heading-tldr" className="mb-3 flex items-baseline gap-3">
          <span className="t-mono text-graphite">§</span>
          <span className="t-label text-ink">TL;DR</span>
        </h2>

        <div
          ref={(node) => {
            if (tldrEvidence && registerAnchorRef) {
              registerAnchorRef(tldrEvidence.index, node);
            }
          }}
          className="border-l-[length:var(--rule-heavy)] border-brass pl-5"
        >
          <PointBody
            point={summary.tldr}
            evidenceEntry={tldrEvidence}
            activeEvidenceIndex={activeEvidenceIndex}
            onHighlightEvidence={onHighlightEvidence}
            onSelectEvidence={onSelectEvidence}
            registerNumeralRef={registerNumeralRef}
            textClassName="font-serif text-[1.375rem] leading-[1.52] text-ink"
          />
        </div>
      </section>

      {/* Six editorial sections */}
      {SECTION_META.map((meta) => {
        const section = sectionByKey.get(meta.key);
        const points = section?.points ?? [];

        return (
          <section
            key={meta.key}
            id={`sec-${meta.key}`}
            aria-labelledby={`heading-${meta.key}`}
            className="scroll-mt-6 border-t-[length:var(--rule-hairline)] border-rule pt-7"
          >
            <h2
              id={`heading-${meta.key}`}
              className="mb-4 flex items-baseline gap-3"
            >
              <span className="t-mono text-graphite">§ {meta.number}</span>
              <span className="t-label text-ink">{meta.label}</span>
            </h2>

            {points.length > 0 ? (
              <ul className="flex flex-col gap-5">
                {points.map((point) => {
                  const entry = indexByPointId.get(point.id);
                  return (
                    <li
                      key={point.id}
                      ref={(node) => {
                        if (entry && registerAnchorRef) {
                          registerAnchorRef(entry.index, node);
                        }
                      }}
                    >
                      <PointBody
                        point={point}
                        evidenceEntry={entry}
                        activeEvidenceIndex={activeEvidenceIndex}
                        onHighlightEvidence={onHighlightEvidence}
                        onSelectEvidence={onSelectEvidence}
                        registerNumeralRef={registerNumeralRef}
                      />
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="t-ui text-graphite">
                Not stated in this section; see Not reported below.
              </p>
            )}
          </section>
        );
      })}

      {/* Key terms */}
      <section
        id="sec-key-terms"
        aria-labelledby="heading-key-terms"
        className="scroll-mt-6 border-t-[length:var(--rule-hairline)] border-rule pt-7"
      >
        <h2 id="heading-key-terms" className="mb-4 flex items-baseline gap-3">
          <span className="t-mono text-graphite">§</span>
          <span className="t-label text-ink">Key terms</span>
        </h2>

        {summary.keyTerms.length > 0 ? (
          <dl className="divide-y divide-rule border-y-[length:var(--rule-hairline)] border-rule">
            {summary.keyTerms.map((entry) => (
              <div key={entry.term} className="flex flex-col gap-1 py-3.5">
                <dt className="font-serif text-[1.0625rem] font-semibold leading-[1.4] text-ink">
                  {entry.term}
                </dt>
                <dd className="t-reading text-[1rem] text-graphite">
                  {entry.meaning}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="t-ui text-graphite">
            No glossary terms were extracted at this reading depth.
          </p>
        )}
      </section>

      {/* Not reported */}
      <section
        id="sec-not-reported"
        aria-labelledby="heading-not-reported"
        className="scroll-mt-6 border-t-[length:var(--rule-hairline)] border-rule pt-7"
      >
        <h2
          id="heading-not-reported"
          className="mb-2 flex items-baseline gap-3"
        >
          <span className="t-mono text-graphite">§</span>
          <span className="t-label text-ink">Not reported</span>
        </h2>

        <p className="t-ui mb-4 text-graphite">
          The paper does not state this.
        </p>

        {summary.notReported.length > 0 ? (
          <ul className="flex flex-col gap-2.5">
            {summary.notReported.map((item) => (
              <li
                key={item}
                className="t-reading flex items-baseline gap-3 text-ink"
              >
                <span aria-hidden="true" className="select-none text-graphite">
                  —
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="t-ui text-graphite">
            No missing items were flagged for this depth.
          </p>
        )}
      </section>
    </div>
  );
}
