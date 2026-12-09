"use client";

import { LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";
import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { ProvenanceMark, RefNumeral } from "@/components/ui";
import { SPECIMEN, findSpecimenPoint } from "@/content/specimen";

interface HighlightRectPath {
  phraseIndex: number;
  d: string;
  length: number;
  height: number;
  delay: number;
  duration: number;
}

interface BrassThreadPath {
  phraseIndex: number;
  d: string;
  length: number;
  delay: number;
  duration: number;
}

interface TextSegment {
  text: string;
  highlightIndex: number | null;
}

const EASE_IN: [number, number, number, number] = [0.2, 0, 0, 1];

const HIGHLIGHT_TIMINGS = [
  { delay: 0.12, duration: 0.36 },
  { delay: 0.5, duration: 0.36 },
  { delay: 0.88, duration: 0.36 },
] as const;

const THREAD_TIMINGS = [
  { delay: 1.32, duration: 0.42 },
  { delay: 1.62, duration: 0.42 },
  { delay: 1.92, duration: 0.48 },
] as const;

const TARGET_PHRASES = [
  "setup for P-SHG which is readily incorporated on commercial multiphoton microscopes",
  "calibration settings are highly system dependent",
  "the accuracy of the polarization control is easily quantified",
] as const;

function truncateRunningHead(title: string, max = 52): string {
  const trimmed = title.trim();
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max - 1).trimEnd()}…`;
}

function buildOrganicHighlightPath(
  x: number,
  y: number,
  width: number,
  height: number,
  lineIdx: number,
): { d: string; length: number } {
  const padX = 3;
  const x1 = Math.max(0, x - padX);
  const x2 = x + width + padX;
  const span = Math.max(8, x2 - x1);
  const yMid = y + height * 0.56;
  const wobble = lineIdx % 2 === 0 ? 1.1 : -1.0;
  const c1x = x1 + span * 0.33;
  const c2x = x1 + span * 0.66;
  const y1 = yMid - wobble;
  const y2 = yMid + wobble * 0.85;
  const yEnd = yMid - wobble * 0.35;

  const d = `M ${x1.toFixed(1)} ${yMid.toFixed(1)} C ${c1x.toFixed(1)} ${y1.toFixed(1)}, ${c2x.toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${yEnd.toFixed(1)}`;
  return { d, length: Math.ceil(span + 8) };
}

function approximateCubicLength(
  x0: number,
  y0: number,
  cx1: number,
  cy1: number,
  cx2: number,
  cy2: number,
  x3: number,
  y3: number,
): number {
  const steps = 16;
  let total = 0;
  let prevX = x0;
  let prevY = y0;

  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    const x =
      mt * mt * mt * x0 +
      3 * mt * mt * t * cx1 +
      3 * mt * t * t * cx2 +
      t * t * t * x3;
    const y =
      mt * mt * mt * y0 +
      3 * mt * mt * t * cy1 +
      3 * mt * t * t * cy2 +
      t * t * t * y3;
    total += Math.hypot(x - prevX, y - prevY);
    prevX = x;
    prevY = y;
  }

  return Math.ceil(total + 4);
}

function splitParagraphByPhrases(
  text: string,
  phrases: readonly string[],
): TextSegment[] {
  const matches: Array<{ start: number; end: number; index: number }> = [];
  phrases.forEach((phrase, index) => {
    const idx = text.indexOf(phrase);
    if (idx !== -1) {
      matches.push({ start: idx, end: idx + phrase.length, index });
    }
  });

  matches.sort((a, b) => a.start - b.start);

  const segments: TextSegment[] = [];
  let cursor = 0;

  for (const match of matches) {
    if (match.start < cursor) continue;
    if (match.start > cursor) {
      segments.push({
        text: text.slice(cursor, match.start),
        highlightIndex: null,
      });
    }
    segments.push({
      text: text.slice(match.start, match.end),
      highlightIndex: match.index,
    });
    cursor = match.end;
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), highlightIndex: null });
  }

  return segments;
}

function formatDoiLabel(url: string): string {
  return url.replace(/^https?:\/\/(dx\.)?doi\.org\//, "doi:");
}

export function EvidenceTrail() {
  const prefersReducedMotion = useReducedMotion();
  const [hasSettled, setHasSettled] = useState(false);
  const [activePhrase, setActivePhrase] = useState<number | null>(null);
  const [highlights, setHighlights] = useState<HighlightRectPath[]>([]);
  const [threads, setThreads] = useState<BrassThreadPath[]>([]);
  const [strokeHeight, setStrokeHeight] = useState(18);

  const trailContainerRef = useRef<HTMLDivElement>(null);
  const pageCardRef = useRef<HTMLElement>(null);
  const pageBodyRef = useRef<HTMLDivElement>(null);
  const answerCardRef = useRef<HTMLElement>(null);
  const phraseRefs = useRef<Array<HTMLElement | null>>([null, null, null]);
  const numeralRefs = useRef<Array<HTMLSpanElement | null>>([null, null, null]);

  const tldrPoint = SPECIMEN.summary.tldr;
  const resultsPoint = findSpecimenPoint("results-2");

  const hasFullAbstract = Boolean(SPECIMEN.abstract?.trim());

  const pageParagraphs = useMemo(() => {
    if (hasFullAbstract && SPECIMEN.abstract) {
      return [splitParagraphByPhrases(SPECIMEN.abstract, TARGET_PHRASES)];
    }

    const q1 = tldrPoint.evidence?.quote ?? "";
    const q2 = resultsPoint?.evidence?.quote ?? "";
    const combined = [q1, q2].filter(Boolean).join(" ");
    return [splitParagraphByPhrases(combined, TARGET_PHRASES)];
  }, [hasFullAbstract, resultsPoint, tldrPoint]);

  const measureGeometry = useCallback(() => {
    const trailEl = trailContainerRef.current;
    const pageBodyEl = pageBodyRef.current;
    const pageCardEl = pageCardRef.current;
    const answerCardEl = answerCardRef.current;

    if (!trailEl || !pageBodyEl || !pageCardEl || !answerCardEl) {
      return;
    }

    const trailRect = trailEl.getBoundingClientRect();
    const pageBodyRect = pageBodyEl.getBoundingClientRect();
    const pageCardRect = pageCardEl.getBoundingClientRect();
    const answerCardRect = answerCardEl.getBoundingClientRect();

    const nextHighlights: HighlightRectPath[] = [];
    const nextThreads: BrassThreadPath[] = [];
    const heights: number[] = [];

    const isSideBySide = answerCardRect.left > pageCardRect.right + 12;

    phraseRefs.current.forEach((markEl, phraseIndex) => {
      if (!markEl) return;

      const range = document.createRange();
      range.selectNodeContents(markEl);
      const rects = Array.from(range.getClientRects()).filter(
        (r) => r.width > 1 && r.height > 1,
      );
      if (rects.length === 0) return;

      const rawLines = rects.map((rect, lineIdx) => {
        heights.push(rect.height);
        return buildOrganicHighlightPath(
          rect.left - pageBodyRect.left,
          rect.top - pageBodyRect.top,
          rect.width,
          rect.height,
          lineIdx,
        );
      });

      const totalLength = rawLines.reduce((sum, l) => sum + l.length, 0) || 1;
      const timing = HIGHLIGHT_TIMINGS[phraseIndex] ?? HIGHLIGHT_TIMINGS[0];
      let elapsed = timing.delay;

      rawLines.forEach((line) => {
        const segmentDuration = Math.max(
          0.08,
          (line.length / totalLength) * timing.duration,
        );
        nextHighlights.push({
          phraseIndex,
          d: line.d,
          length: line.length,
          height: rects[0].height,
          delay: elapsed,
          duration: segmentDuration,
        });
        elapsed += segmentDuration;
      });

      const numeralEl = numeralRefs.current[phraseIndex];
      if (isSideBySide && numeralEl) {
        const anchorRect = rects[rects.length - 1];
        const numeralRect = numeralEl.getBoundingClientRect();

        const startX = anchorRect.right - trailRect.left + 4;
        const startY =
          anchorRect.top + anchorRect.height * 0.52 - trailRect.top;
        const endX = numeralRect.left - trailRect.left - 3;
        const endY = numeralRect.top + numeralRect.height * 0.5 - trailRect.top;

        if (endX > startX + 8) {
          const dx = endX - startX;
          const cx1 = startX + dx * 0.45;
          const cy1 = startY;
          const cx2 = startX + dx * 0.55;
          const cy2 = endY;

          const d = `M ${startX.toFixed(1)} ${startY.toFixed(1)} C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}`;
          const length = approximateCubicLength(
            startX,
            startY,
            cx1,
            cy1,
            cx2,
            cy2,
            endX,
            endY,
          );
          const threadTiming =
            THREAD_TIMINGS[phraseIndex] ?? THREAD_TIMINGS[0];

          nextThreads.push({
            phraseIndex,
            d,
            length,
            delay: threadTiming.delay,
            duration: threadTiming.duration,
          });
        }
      }
    });

    if (heights.length > 0) {
      const avg = heights.reduce((a, b) => a + b, 0) / heights.length;
      setStrokeHeight(Math.max(14, Math.round(avg * 0.86)));
    }

    setHighlights(nextHighlights);
    setThreads(nextThreads);
  }, []);

  useLayoutEffect(() => {
    let cancelled = false;
    let lastWidth = -1;

    const runMeasure = () => {
      if (cancelled) return;
      const width = trailContainerRef.current?.getBoundingClientRect().width ?? 0;
      if (Math.abs(width - lastWidth) < 1) return;
      lastWidth = width;
      measureGeometry();
    };

    const rafId = window.requestAnimationFrame(() => {
      if (document.fonts?.ready) {
        void document.fonts.ready.then(runMeasure);
      } else {
        runMeasure();
      }
    });

    const trailEl = trailContainerRef.current;
    const observer =
      typeof ResizeObserver !== "undefined" && trailEl
        ? new ResizeObserver((entries) => {
            const width = entries[0]?.contentRect.width ?? 0;
            if (Math.abs(width - lastWidth) < 1) return;
            lastWidth = width;
            measureGeometry();
          })
        : null;

    if (observer && trailEl) {
      observer.observe(trailEl);
    }

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [measureGeometry]);

  const runningHead = truncateRunningHead(SPECIMEN.title);
  const skipAnimation = Boolean(prefersReducedMotion) || hasSettled;

  return (
    <LazyMotion features={domAnimation} strict>
      <div className="mt-12 sm:mt-14">
      <div
        ref={trailContainerRef}
        className="relative grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-12"
      >
        {/* Fine 1px brass threads connecting highlighted abstract phrases to answer numerals */}
        {threads.length > 0 ? (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 hidden h-full w-full overflow-visible lg:block"
          >
            {threads.map((thread) => {
              const isHighlighted = activePhrase === thread.phraseIndex;
              const isDimmed =
                activePhrase !== null && activePhrase !== thread.phraseIndex;
              const targetOpacity = isHighlighted
                ? 0.95
                : isDimmed
                  ? 0.25
                  : 0.6;

              return (
                <m.path
                  key={`thread-${thread.phraseIndex}`}
                  d={thread.d}
                  fill="none"
                  stroke="var(--brass)"
                  strokeOpacity={targetOpacity}
                  strokeWidth={isHighlighted ? 1.5 : 1}
                  strokeLinecap="round"
                  strokeDasharray={thread.length}
                  className="transition-[stroke-opacity,stroke-width] duration-[var(--duration-fast)] ease-[var(--ease-in)]"
                  initial={
                    skipAnimation ? false : { strokeDashoffset: thread.length }
                  }
                  animate={{ strokeDashoffset: 0 }}
                  transition={
                    skipAnimation
                      ? { duration: 0 }
                      : {
                          delay: thread.delay,
                          duration: thread.duration,
                          ease: EASE_IN,
                        }
                  }
                  onAnimationComplete={() => {
                    if (thread.phraseIndex === 2) {
                      setHasSettled(true);
                    }
                  }}
                />
              );
            })}
          </svg>
        ) : null}

        {/* Left: Typeset paper page on --surface */}
        <article
          ref={pageCardRef}
          aria-label="Specimen source page excerpt"
          className="relative z-10 rounded-[var(--radius-2)] border border-rule bg-surface px-6 py-6 sm:px-8 sm:py-7 lg:col-span-7"
        >
          <header className="mb-5 flex items-baseline justify-between gap-4 border-b-[length:var(--rule-hairline)] border-rule pb-2.5">
            <span className="t-label truncate text-graphite">
              {runningHead} · p. 1
            </span>
            <span className="t-mono shrink-0 text-[0.75rem] text-graphite">
              Abstract
            </span>
          </header>

          {!hasFullAbstract ? (
            <p className="mb-4 border-l-2 border-brass pl-3 font-mono text-[0.75rem] leading-[1.45] text-graphite">
              TODO: Full abstract text pending in{" "}
              <code>src/content/specimen.json</code> — showing verified page 1
              excerpts from this run.
            </p>
          ) : null}

          <div
            ref={pageBodyRef}
            lang="en"
            className="relative font-serif text-[1.0625rem] leading-[1.68] text-ink [font-optical-sizing:auto]"
          >
            {highlights.length > 0 ? (
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible"
              >
                {highlights.map((seg, idx) => {
                  const isActive = activePhrase === seg.phraseIndex;
                  const targetOpacity = isActive ? 0.5 : 0.3;

                  return (
                    <m.path
                      key={`hl-${seg.phraseIndex}-${idx}`}
                      d={seg.d}
                      fill="none"
                      stroke="var(--brass)"
                      strokeOpacity={targetOpacity}
                      strokeWidth={strokeHeight}
                      strokeLinecap="round"
                      strokeDasharray={seg.length}
                      className="transition-[stroke-opacity] duration-[var(--duration-fast)] ease-[var(--ease-in)]"
                      initial={
                        skipAnimation ? false : { strokeDashoffset: seg.length }
                      }
                      animate={{ strokeDashoffset: 0 }}
                      transition={
                        skipAnimation
                          ? { duration: 0 }
                          : {
                              delay: seg.delay,
                              duration: seg.duration,
                              ease: EASE_IN,
                            }
                      }
                    />
                  );
                })}
              </svg>
            ) : null}

            {pageParagraphs.map((segments, pIdx) => (
              <p key={pIdx} className="relative z-10">
                {segments.map((segment, sIdx) => {
                  if (segment.highlightIndex === null) {
                    return <span key={sIdx}>{segment.text}</span>;
                  }

                  const idx = segment.highlightIndex;
                  return (
                    <mark
                      key={sIdx}
                      ref={(el) => {
                        phraseRefs.current[idx] = el;
                      }}
                      onMouseEnter={() => setActivePhrase(idx)}
                      onMouseLeave={() => setActivePhrase(null)}
                      className="bg-transparent text-inherit"
                    >
                      {segment.text}
                    </mark>
                  );
                })}
              </p>
            ))}
          </div>

          <footer className="mt-6 border-t-[length:var(--rule-hairline)] border-rule pt-2.5 text-center">
            <span className="t-mono text-[0.75rem] text-graphite">1</span>
          </footer>
        </article>

        {/* Right: Answer card with two real summary points carrying reference numerals */}
        <aside
          ref={answerCardRef}
          aria-label="Verified summary card excerpt"
          className="relative z-10 rounded-[var(--radius-2)] border border-rule bg-raised p-6 sm:p-7 lg:col-span-5"
          style={{ "--card-pad": "1.5rem" } as CSSProperties}
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b-[length:var(--rule-hairline)] border-rule pb-3">
            <ProvenanceMark variant="paper" />
            <span className="t-mono text-[0.75rem] text-graphite">
              Depth: {SPECIMEN.depth}
            </span>
          </div>

          <ul className="flex flex-col divide-y divide-rule">
            <li className="pb-4">
              <p className="font-serif text-[1rem] leading-[1.58] text-ink [font-optical-sizing:auto]">
                {tldrPoint.text}
                <span
                  ref={(el) => {
                    numeralRefs.current[0] = el;
                  }}
                  className="inline-flex"
                >
                  <RefNumeral
                    index={1}
                    page={tldrPoint.evidence?.page ?? 1}
                    active={activePhrase === 0}
                    className="min-h-6 min-w-6 justify-center -my-2"
                    onMouseEnter={() => setActivePhrase(0)}
                    onMouseLeave={() => setActivePhrase(null)}
                    onFocus={() => setActivePhrase(0)}
                    onBlur={() => setActivePhrase(null)}
                  />
                </span>
              </p>
              <p className="mt-2 t-mono text-[0.75rem] text-graphite">
                p. {tldrPoint.evidence?.page ?? 1} · Verified against PDF
              </p>
            </li>

            {resultsPoint ? (
              <li className="pt-4">
                <p className="font-serif text-[1rem] leading-[1.58] text-ink [font-optical-sizing:auto]">
                  {resultsPoint.text}
                  <span
                    ref={(el) => {
                      numeralRefs.current[1] = el;
                    }}
                    className="inline-flex"
                  >
                    <RefNumeral
                      index={2}
                      page={resultsPoint.evidence?.page ?? 1}
                      active={activePhrase === 1}
                      className="min-h-6 min-w-6 justify-center -my-2"
                      onMouseEnter={() => setActivePhrase(1)}
                      onMouseLeave={() => setActivePhrase(null)}
                      onFocus={() => setActivePhrase(1)}
                      onBlur={() => setActivePhrase(null)}
                    />
                  </span>
                  <span
                    ref={(el) => {
                      numeralRefs.current[2] = el;
                    }}
                    className="ml-1.5 inline-flex"
                  >
                    <RefNumeral
                      index={3}
                      page={resultsPoint.evidence?.page ?? 1}
                      active={activePhrase === 2}
                      className="min-h-6 min-w-6 justify-center -my-2"
                      onMouseEnter={() => setActivePhrase(2)}
                      onMouseLeave={() => setActivePhrase(null)}
                      onFocus={() => setActivePhrase(2)}
                      onBlur={() => setActivePhrase(null)}
                    />
                  </span>
                </p>
                <p className="mt-2 t-mono text-[0.75rem] text-graphite">
                  p. {resultsPoint.evidence?.page ?? 1} · Verified against PDF
                </p>
              </li>
            ) : null}
          </ul>
        </aside>
      </div>

      {/* Paper credit under the evidence trail */}
      <p className="mt-4 font-sans text-[0.8125rem] leading-[1.55] text-graphite">
        Specimen from a real run on{" "}
        <cite className="font-serif not-italic text-ink">
          “{SPECIMEN.title}”
        </cite>{" "}
        by {SPECIMEN.authors.join(", ")} ({SPECIMEN.year}) ·{" "}
        <span>{SPECIMEN.licence}</span> ·{" "}
        <a
          href={SPECIMEN.link}
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-[0.75rem] text-oxblood underline-offset-4 hover:underline rounded-[var(--radius-2)] focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-2"
        >
          {formatDoiLabel(SPECIMEN.link)} →
        </a>
      </p>
      </div>
    </LazyMotion>
  );
}
