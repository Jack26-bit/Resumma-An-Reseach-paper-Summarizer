"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { AiText, ProvenanceMark, RefNumeral } from "@/components/ui";
import type { SummaryPoint } from "@/lib/types";

interface CalloutSpec {
  id: string;
  number: string;
  label: string;
  detail: string;
  side: "left" | "right";
}

const CALLOUTS: readonly CalloutSpec[] = [
  {
    id: "paper-mark",
    number: "01",
    label: "■ FROM THE PAPER mark",
    detail:
      "Solid verdigris square and small caps: claim stated directly by the authors.",
    side: "left",
  },
  {
    id: "ref-numeral",
    number: "02",
    label: "Reference numeral",
    detail:
      "Mono superscript linking the claim to its marginal sidenote and page drawer.",
    side: "right",
  },
  {
    id: "page-number",
    number: "03",
    label: "Page number",
    detail:
      "1-based PDF page number where the quote appears; opens the source drawer.",
    side: "right",
  },
  {
    id: "verified-quote",
    number: "04",
    label: "Verified quote",
    detail:
      "Verbatim excerpt (max 25 words) matched by the server against extracted PDF text.",
    side: "left",
  },
  {
    id: "ai-line",
    number: "05",
    label: "□ AI EXPLANATION line",
    detail:
      "Hollow oxblood square and dotted underline: plain-language context, never mixed into paper claims.",
    side: "left",
  },
];

interface LeaderLine {
  id: string;
  d: string;
  dotX: number;
  dotY: number;
}

export interface AnatomyDiagramProps {
  paperPoint: SummaryPoint;
  aiPoint: SummaryPoint;
}

export function AnatomyDiagram({ paperPoint, aiPoint }: AnatomyDiagramProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const calloutRefs = useRef<Record<string, HTMLElement | null>>({});
  const targetRefs = useRef<Record<string, HTMLElement | null>>({});
  const [lines, setLines] = useState<LeaderLine[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  const measureLines = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const containerRect = container.getBoundingClientRect();
    if (containerRect.width < 1024) {
      setLines([]);
      return;
    }

    const nextLines: LeaderLine[] = [];

    for (const item of CALLOUTS) {
      const calloutEl = calloutRefs.current[item.id];
      const targetEl = targetRefs.current[item.id];
      if (!calloutEl || !targetEl) continue;

      const cRect = calloutEl.getBoundingClientRect();
      const tRect = targetEl.getBoundingClientRect();
      if (cRect.width === 0 || tRect.width === 0) continue;

      const y1 = cRect.top + cRect.height * 0.5 - containerRect.top;
      const y2 = tRect.top + tRect.height * 0.5 - containerRect.top;

      if (item.side === "left") {
        const x1 = cRect.right - containerRect.left + 10;
        const x2 = tRect.left - containerRect.left - 8;
        if (x2 <= x1 + 8) continue;

        const midX = x1 + (x2 - x1) * 0.45;
        const d =
          Math.abs(y2 - y1) < 3
            ? `M ${x1.toFixed(1)} ${y2.toFixed(1)} H ${x2.toFixed(1)}`
            : `M ${x1.toFixed(1)} ${y1.toFixed(1)} H ${midX.toFixed(1)} V ${y2.toFixed(1)} H ${x2.toFixed(1)}`;
        nextLines.push({ id: item.id, d, dotX: x2, dotY: y2 });
      } else {
        const x1 = cRect.left - containerRect.left - 10;
        const x2 = tRect.right - containerRect.left + 8;
        if (x1 <= x2 + 8) continue;

        const midX = x1 - (x1 - x2) * 0.45;
        const d =
          Math.abs(y2 - y1) < 3
            ? `M ${x1.toFixed(1)} ${y2.toFixed(1)} H ${x2.toFixed(1)}`
            : `M ${x1.toFixed(1)} ${y1.toFixed(1)} H ${midX.toFixed(1)} V ${y2.toFixed(1)} H ${x2.toFixed(1)}`;
        nextLines.push({ id: item.id, d, dotX: x2, dotY: y2 });
      }
    }

    setLines(nextLines);
  }, []);

  useLayoutEffect(() => {
    let cancelled = false;
    let lastWidth = -1;

    const runMeasure = () => {
      if (cancelled) return;
      const width = containerRef.current?.getBoundingClientRect().width ?? 0;
      if (Math.abs(width - lastWidth) < 1) return;
      lastWidth = width;
      measureLines();
    };

    const rafId = window.requestAnimationFrame(() => {
      if (document.fonts?.ready) {
        void document.fonts.ready.then(runMeasure);
      } else {
        runMeasure();
      }
    });

    const container = containerRef.current;
    const observer =
      typeof ResizeObserver !== "undefined" && container
        ? new ResizeObserver((entries) => {
            const width = entries[0]?.contentRect.width ?? 0;
            if (Math.abs(width - lastWidth) < 1) return;
            lastWidth = width;
            measureLines();
          })
        : null;

    if (observer && container) {
      observer.observe(container);
    }

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [measureLines]);

  const leftCallouts = CALLOUTS.filter((c) => c.side === "left");
  const rightCallouts = CALLOUTS.filter((c) => c.side === "right");
  const pageNumber = paperPoint.evidence?.page ?? 4;
  const quote = paperPoint.evidence?.quote ?? "";

  return (
    <div className="mt-12">
      <div
        ref={containerRef}
        className="relative grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-6"
      >
        {/* Desktop leader lines overlay */}
        {lines.length > 0 ? (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 hidden h-full w-full overflow-visible lg:block"
          >
            {lines.map((line) => {
              const isActive = activeId === line.id;
              return (
                <g key={line.id}>
                  <path
                    d={line.d}
                    fill="none"
                    stroke={isActive ? "var(--brass)" : "var(--graphite)"}
                    strokeOpacity={isActive ? 0.95 : 0.45}
                    strokeWidth={isActive ? 1.25 : 1}
                    className="transition-[stroke,stroke-opacity] duration-[var(--duration-fast)] ease-[var(--ease-in)]"
                  />
                  <circle
                    cx={line.dotX}
                    cy={line.dotY}
                    r={isActive ? 3 : 2.5}
                    fill={isActive ? "var(--brass)" : "var(--ink)"}
                    className="transition-colors duration-[var(--duration-fast)] ease-[var(--ease-in)]"
                  />
                </g>
              );
            })}
          </svg>
        ) : null}

        {/* Left margin callouts (desktop only) */}
        <div className="hidden flex-col justify-between gap-12 lg:col-span-3 lg:flex lg:self-stretch lg:py-4">
          {leftCallouts.map((item) => {
            const isActive = activeId === item.id;
            return (
              <div
                key={item.id}
                onMouseEnter={() => setActiveId(item.id)}
                onMouseLeave={() => setActiveId(null)}
                className="text-right"
              >
                <div
                  ref={(el) => {
                    calloutRefs.current[item.id] = el;
                  }}
                  className="inline-flex items-baseline justify-end gap-2"
                >
                  <span
                    className={`t-mono text-[0.75rem] ${
                      isActive ? "text-oxblood" : "text-graphite"
                    }`}
                  >
                    {item.number}
                  </span>
                  <span
                    className={`t-label transition-colors duration-[var(--duration-fast)] ease-[var(--ease-in)] ${
                      isActive ? "text-oxblood" : "text-ink"
                    }`}
                  >
                    {item.label}
                  </span>
                </div>
                <p className="mt-1.5 font-sans text-[0.8125rem] leading-[1.45] text-graphite">
                  {item.detail}
                </p>
              </div>
            );
          })}
        </div>

        {/* Center: Enlarged real summary point + AI explanation */}
        <figure
          aria-label="Annotated summary point diagram"
          className="relative z-10 rounded-[var(--radius-2)] border border-rule bg-surface p-6 sm:p-8 lg:col-span-6"
        >
          {/* 01: Provenance mark */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-[length:var(--rule-hairline)] border-rule pb-4">
            <div
              ref={(el) => {
                targetRefs.current["paper-mark"] = el;
              }}
              onMouseEnter={() => setActiveId("paper-mark")}
              onMouseLeave={() => setActiveId(null)}
              className="inline-flex items-center gap-2"
            >
              <span
                aria-hidden="true"
                className="t-mono text-[0.75rem] text-graphite lg:hidden"
              >
                01
              </span>
              <ProvenanceMark variant="paper" />
            </div>
            <span className="t-mono text-[0.75rem] text-graphite">
              Method · {paperPoint.id}
            </span>
          </div>

          {/* Enlarged claim + 02: Reference numeral */}
          <p className="mt-5 font-serif text-[1.25rem] leading-[1.52] text-ink [font-optical-sizing:auto] sm:text-[1.375rem]">
            {paperPoint.text}
            <span
              ref={(el) => {
                targetRefs.current["ref-numeral"] = el;
              }}
              className="inline-flex items-center"
            >
              <RefNumeral
                index={1}
                page={pageNumber}
                active={activeId === "ref-numeral"}
                className="min-h-6 min-w-6 justify-center -my-2"
                onMouseEnter={() => setActiveId("ref-numeral")}
                onMouseLeave={() => setActiveId(null)}
                onFocus={() => setActiveId("ref-numeral")}
                onBlur={() => setActiveId(null)}
              />
              <span
                aria-hidden="true"
                className="ml-1 t-mono text-[0.75rem] text-graphite lg:hidden"
              >
                02
              </span>
            </span>
          </p>

          {/* 03: Page number + 04: Verified quote */}
          <div className="mt-6 border-t-[length:var(--rule-hairline)] border-rule pt-4">
            <div className="flex items-baseline justify-between gap-4">
              <span className="t-label text-graphite">Evidence</span>
              <span
                ref={(el) => {
                  targetRefs.current["page-number"] = el;
                }}
                onMouseEnter={() => setActiveId("page-number")}
                onMouseLeave={() => setActiveId(null)}
                className="inline-flex items-baseline gap-1.5"
              >
                <span
                  aria-hidden="true"
                  className="t-mono text-[0.75rem] text-graphite lg:hidden"
                >
                  03
                </span>
                <span
                  className={`t-mono transition-colors duration-[var(--duration-fast)] ease-[var(--ease-in)] ${
                    activeId === "page-number" ? "text-oxblood" : "text-ink"
                  }`}
                >
                  p. {pageNumber}
                </span>
                <span className="t-mono text-[0.75rem] text-verdigris">
                  · Verified
                </span>
              </span>
            </div>

            <blockquote
              ref={(el) => {
                targetRefs.current["verified-quote"] = el;
              }}
              onMouseEnter={() => setActiveId("verified-quote")}
              onMouseLeave={() => setActiveId(null)}
              className="mt-2.5 border-l-2 border-verdigris pl-4 font-serif text-[1rem] italic leading-[1.58] text-ink [font-optical-sizing:auto]"
            >
              <span
                aria-hidden="true"
                className="mr-1.5 not-italic t-mono text-[0.75rem] text-graphite lg:hidden"
              >
                04
              </span>
              “{quote}”
            </blockquote>
          </div>

          {/* 05: AI explanation line beneath it */}
          <div
            ref={(el) => {
              targetRefs.current["ai-line"] = el;
            }}
            onMouseEnter={() => setActiveId("ai-line")}
            onMouseLeave={() => setActiveId(null)}
            className="mt-6 border-t-[length:var(--rule-hairline)] border-rule pt-5"
          >
            <div className="mb-2 flex items-center gap-2">
              <span
                aria-hidden="true"
                className="t-mono text-[0.75rem] text-graphite lg:hidden"
              >
                05
              </span>
              <ProvenanceMark variant="ai" />
            </div>
            <p className="font-serif text-[1rem] leading-[1.58] text-ink [font-optical-sizing:auto]">
              <AiText>{aiPoint.text}</AiText>
            </p>
          </div>
        </figure>

        {/* Right margin callouts (desktop only) */}
        <div className="hidden flex-col justify-center gap-16 lg:col-span-3 lg:flex lg:self-stretch lg:py-8">
          {rightCallouts.map((item) => {
            const isActive = activeId === item.id;
            return (
              <div
                key={item.id}
                onMouseEnter={() => setActiveId(item.id)}
                onMouseLeave={() => setActiveId(null)}
                className="text-left"
              >
                <div
                  ref={(el) => {
                    calloutRefs.current[item.id] = el;
                  }}
                  className="inline-flex items-baseline gap-2"
                >
                  <span
                    className={`t-mono text-[0.75rem] ${
                      isActive ? "text-oxblood" : "text-graphite"
                    }`}
                  >
                    {item.number}
                  </span>
                  <span
                    className={`t-label transition-colors duration-[var(--duration-fast)] ease-[var(--ease-in)] ${
                      isActive ? "text-oxblood" : "text-ink"
                    }`}
                  >
                    {item.label}
                  </span>
                </div>
                <p className="mt-1.5 font-sans text-[0.8125rem] leading-[1.45] text-graphite">
                  {item.detail}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Phone & tablet numbered key below */}
      <ol
        aria-label="Diagram key"
        className="mt-6 divide-y divide-rule border-y-[length:var(--rule-hairline)] border-rule lg:hidden"
      >
        {CALLOUTS.map((item) => (
          <li key={item.id} className="flex items-baseline gap-4 py-3.5">
            <span className="w-6 shrink-0 t-mono text-graphite">
              {item.number}
            </span>
            <div className="flex flex-col gap-1">
              <span className="t-label text-ink">{item.label}</span>
              <span className="font-sans text-[0.875rem] leading-[1.45] text-graphite">
                {item.detail}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

