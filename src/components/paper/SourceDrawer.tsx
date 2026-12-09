"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  Button,
  Drawer,
  DrawerContent,
  Note,
  Skeleton,
  buttonClassName,
} from "@/components/ui";
import { getSignedPdfUrl } from "@/lib/data/papers";
import type { ApiError, ApiResult } from "@/lib/types";
import { describeApiError } from "./errors";
import { SAMPLE_PAGE_TEXTS } from "./fixtures/sample-pages";
import styles from "./paper.module.css";
import { findQuoteRangeInPageText } from "./quote-match";
import type { IndexedEvidence } from "./summary-utils";

export interface SourceDrawerProps {
  paperId: string;
  paperTitle: string;
  hasPdf: boolean;
  isFixture?: boolean;
  target: IndexedEvidence | null;
  onClose: () => void;
}

interface HighlightSegment {
  d: string;
  length: number;
  durationMs: number;
  delayMs: number;
}

type PageFetchState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "loaded"; page: number; text: string }
  | { status: "error"; error: ApiError };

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
  const yMid = y + height * 0.54;
  // Slight hand-drawn vertical wobble so edges look inked rather than geometric.
  const wobble = lineIdx % 2 === 0 ? 1.1 : -1.0;
  const c1x = x1 + span * 0.33;
  const c2x = x1 + span * 0.66;
  const y1 = yMid - wobble;
  const y2 = yMid + wobble * 0.85;
  const yEnd = yMid - wobble * 0.35;

  const d = `M ${x1.toFixed(1)} ${yMid.toFixed(1)} C ${c1x.toFixed(1)} ${y1.toFixed(1)}, ${c2x.toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${yEnd.toFixed(1)}`;
  return { d, length: Math.ceil(span + 6) };
}

function truncateRunningHead(title: string, max = 44): string {
  const trimmed = title.trim();
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max - 1).trimEnd()}…`;
}

function initialPageState(
  pageNumber: number | null,
  isFixture: boolean,
): PageFetchState {
  if (pageNumber === null) {
    return { status: "idle" };
  }
  if (isFixture) {
    const fixtureText = SAMPLE_PAGE_TEXTS[pageNumber];
    return fixtureText
      ? { status: "loaded", page: pageNumber, text: fixtureText }
      : {
          status: "error",
          error: {
            code: "NOT_FOUND",
            message: `Fixture text for page ${pageNumber} is not included.`,
          },
        };
  }
  return { status: "loading" };
}

function SourceDrawerBody({
  paperId,
  paperTitle,
  hasPdf,
  isFixture,
  target,
}: {
  paperId: string;
  paperTitle: string;
  hasPdf: boolean;
  isFixture: boolean;
  target: IndexedEvidence;
}) {
  const pageNumber = target.evidence.page;
  const quote = target.evidence.quote;

  const [pageState, setPageState] = useState<PageFetchState>(() =>
    initialPageState(pageNumber, isFixture),
  );
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [pdfUrlError, setPdfUrlError] = useState<string | null>(null);
  const [openingPdf, setOpeningPdf] = useState(false);
  const [highlightPaths, setHighlightPaths] = useState<HighlightSegment[]>([]);
  const [strokeHeight, setStrokeHeight] = useState<number>(18);
  const [retryToken, setRetryToken] = useState(0);

  const pageBodyRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (isFixture || pageNumber === null) {
      return;
    }

    const controller = new AbortController();

    fetch(
      `/api/page-text?paperId=${encodeURIComponent(paperId)}&page=${encodeURIComponent(String(pageNumber))}`,
      { signal: controller.signal },
    )
      .then(async (response) => {
        const json = (await response.json()) as ApiResult<{
          page: number;
          text: string;
        }>;
        if (controller.signal.aborted) return;
        if (json.ok) {
          setPageState({
            status: "loaded",
            page: json.data.page,
            text: json.data.text,
          });
        } else {
          setPageState({ status: "error", error: json.error });
        }
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        if (err instanceof DOMException && err.name === "AbortError") return;
        setPageState({
          status: "error",
          error: {
            code: "AI_FAILED",
            message: "Could not load the extracted page text.",
          },
        });
      });

    return () => controller.abort();
  }, [pageNumber, paperId, isFixture, retryToken]);

  useEffect(() => {
    if (!hasPdf || isFixture) return;

    let cancelled = false;
    getSignedPdfUrl(paperId).then((res) => {
      if (cancelled) return;
      if (res.ok) {
        setSignedUrl(res.data);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [hasPdf, isFixture, paperId]);

  const matchRange = useMemo(() => {
    if (pageState.status !== "loaded" || !quote) return null;
    return findQuoteRangeInPageText(pageState.text, quote);
  }, [pageState, quote]);

  const measureHighlight = useCallback(() => {
    const container = pageBodyRef.current;
    const markEl = markRef.current;
    if (!container || !markEl) {
      setHighlightPaths([]);
      return;
    }

    const range = document.createRange();
    range.selectNodeContents(markEl);
    const rects = Array.from(range.getClientRects()).filter(
      (r) => r.width > 1 && r.height > 1,
    );
    if (rects.length === 0) {
      setHighlightPaths([]);
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const rawLines = rects.map((rect, idx) => ({
      ...buildOrganicHighlightPath(
        rect.left - containerRect.left,
        rect.top - containerRect.top,
        rect.width,
        rect.height,
        idx,
      ),
      height: rect.height,
    }));

    const totalLen = rawLines.reduce((acc, l) => acc + l.length, 0) || 1;
    const totalMs = 600;
    let elapsedMs = 0;

    const segments: HighlightSegment[] = rawLines.map((line) => {
      const durationMs = Math.max(
        90,
        Math.round((line.length / totalLen) * totalMs),
      );
      const segment: HighlightSegment = {
        d: line.d,
        length: line.length,
        durationMs,
        delayMs: elapsedMs,
      };
      elapsedMs += durationMs;
      return segment;
    });

    const avgHeight =
      rawLines.reduce((sum, r) => sum + r.height, 0) / rawLines.length;
    setStrokeHeight(Math.max(14, Math.round(avgHeight * 0.88)));
    setHighlightPaths(segments);
  }, []);

  useLayoutEffect(() => {
    if (pageState.status !== "loaded" || !matchRange) return;

    const rafId = window.requestAnimationFrame(() => {
      measureHighlight();
      if (markRef.current) {
        const reduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        markRef.current.scrollIntoView({
          behavior: reduced ? "auto" : "smooth",
          block: "center",
        });
      }
    });

    const handleResize = () => measureHighlight();
    window.addEventListener("resize", handleResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, [pageState, matchRange, measureHighlight]);

  async function handleFetchAndOpenPdf() {
    if (openingPdf) return;
    setOpeningPdf(true);
    setPdfUrlError(null);

    const res = await getSignedPdfUrl(paperId);
    setOpeningPdf(false);

    if (!res.ok) {
      setPdfUrlError(res.error.message);
      return;
    }

    setSignedUrl(res.data);
    window.open(res.data, "_blank", "noopener,noreferrer");
  }

  function handleRetryFetch() {
    setPageState({ status: "loading" });
    setRetryToken((t) => t + 1);
  }

  const runningHeadTitle = truncateRunningHead(paperTitle);
  const errorDetails =
    pageState.status === "error"
      ? describeApiError(pageState.error, {
          alreadyUploaded: true,
          loginNext: `/paper/${paperId}`,
        })
      : null;

  return (
    <div className="flex flex-col gap-5">
      {pageNumber === null ? (
        <Note variant="warning" title="Page number not recorded">
          No page number was returned for this citation, so the source page
          cannot be displayed automatically.
        </Note>
      ) : pageState.status === "loading" ? (
        <div
          aria-label="Loading page text"
          className="flex flex-col gap-3 rounded-[var(--radius-2)] border border-rule bg-raised p-6"
        >
          <Skeleton className="h-3.5 w-48" />
          <div className="my-2 border-t border-rule" />
          {Array.from({ length: 9 }).map((_, idx) => (
            <Skeleton
              key={idx}
              className={`h-4 ${idx % 3 === 2 ? "w-5/6" : "w-full"}`}
            />
          ))}
        </div>
      ) : errorDetails ? (
        <Note variant="error" title={errorDetails.title}>
          <p>{errorDetails.message}</p>
          <div className="mt-3">
            <Button variant="secondary" size="sm" onClick={handleRetryFetch}>
              Try again
            </Button>
          </div>
        </Note>
      ) : pageState.status === "loaded" ? (
        <>
          {!matchRange ? (
            <Note variant="warning" title="Quote not found on this page">
              The exact quote could not be matched in the extracted text of page{" "}
              {pageState.page}. Review the page below or open the original PDF.
            </Note>
          ) : null}

          <div className="rounded-[var(--radius-2)] border border-rule bg-raised px-6 py-6 sm:px-7">
            <div className="mb-5 flex items-baseline justify-between gap-4 border-b-[length:var(--rule-hairline)] border-rule pb-2.5">
              <span className="t-label truncate text-graphite">
                {runningHeadTitle} · p. {pageState.page}
              </span>
            </div>

            <div
              ref={pageBodyRef}
              lang="en"
              className={`relative font-serif text-[16px] leading-[1.65] text-ink ${styles.printedPageText}`}
            >
              {highlightPaths.length > 0 ? (
                <svg
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible"
                >
                  {highlightPaths.map((seg, idx) => (
                    <path
                      key={idx}
                      d={seg.d}
                      fill="none"
                      stroke="var(--brass)"
                      strokeOpacity={0.35}
                      strokeWidth={strokeHeight}
                      strokeLinecap="round"
                      className={styles.highlightStroke}
                      style={
                        {
                          "--hl-length": `${seg.length}`,
                          "--hl-duration": `${seg.durationMs}ms`,
                          "--hl-delay": `${seg.delayMs}ms`,
                        } as CSSProperties
                      }
                    />
                  ))}
                </svg>
              ) : null}

              <p className="relative z-10 whitespace-pre-wrap">
                {matchRange ? (
                  <>
                    {pageState.text.slice(0, matchRange.start)}
                    <mark
                      ref={markRef}
                      className="bg-transparent text-inherit"
                    >
                      {pageState.text.slice(matchRange.start, matchRange.end)}
                    </mark>
                    {pageState.text.slice(matchRange.end)}
                  </>
                ) : (
                  pageState.text
                )}
              </p>
            </div>

            <div className="mt-6 border-t-[length:var(--rule-hairline)] border-rule pt-2.5 text-center">
              <span className="t-mono text-graphite">{pageState.page}</span>
            </div>
          </div>
        </>
      ) : null}

      <div className="flex flex-col gap-2 border-t border-rule pt-4">
        {hasPdf && !isFixture ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            {signedUrl ? (
              <a
                href={signedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClassName({
                  variant: "quiet",
                  size: "sm",
                })}
              >
                Open the original PDF
              </a>
            ) : (
              <Button
                variant="quiet"
                size="sm"
                loading={openingPdf}
                onClick={handleFetchAndOpenPdf}
              >
                Open the original PDF
              </Button>
            )}
            <span className="t-mono text-[0.75rem] text-graphite">
              60 s signed link
            </span>
          </div>
        ) : (
          <span className="t-ui text-[0.875rem] text-graphite">
            Original PDF link unavailable in fixture preview.
          </span>
        )}

        {pdfUrlError ? (
          <p className="t-ui text-[0.875rem] text-oxblood">{pdfUrlError}</p>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Right-hand Drawer displaying the extracted PDF page set like a printed leaf,
 * with a hand-drawn SVG highlighter stroke over the matched verbatim quote
 * and a quiet link to open the original PDF via a 60-second signed URL.
 */
export function SourceDrawer({
  paperId,
  paperTitle,
  hasPdf,
  isFixture = false,
  target,
  onClose,
}: SourceDrawerProps) {
  const pageNumber = target?.evidence.page ?? null;

  return (
    <Drawer
      open={target !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {target ? (
        <DrawerContent
          title={
            pageNumber !== null ? `Source — Page ${pageNumber}` : "Source page"
          }
          description={`Evidence ${target.index} · ${target.sectionLabel}`}
        >
          <SourceDrawerBody
            key={`${target.pointId}-${pageNumber ?? "none"}`}
            paperId={paperId}
            paperTitle={paperTitle}
            hasPdf={hasPdf}
            isFixture={isFixture}
            target={target}
          />
        </DrawerContent>
      ) : null}
    </Drawer>
  );
}
