"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  AiText,
  Button,
  Note,
  ProgressLine,
  RefNumeral,
  Sidenote,
  Textarea,
  buttonClassName,
} from "@/components/ui";
import type { QuestionRow } from "@/lib/data/types";
import type { ApiError, ApiResult, SummaryPoint } from "@/lib/types";
import { describeApiError } from "./errors";
import { formatElapsedTime } from "./format";
import styles from "./paper.module.css";
import type { IndexedEvidence } from "./summary-utils";
import { useMarginaliaLayout } from "./useMarginaliaLayout";

export interface AskTabProps {
  paperId: string;
  hasPdf: boolean;
  isFixture?: boolean;
  initialQuestions: QuestionRow[];
  onOpenBottomSheet: (entry: IndexedEvidence) => void;
  onSeeInPaper: (entry: IndexedEvidence) => void;
}

type AskAnswerPayload = {
  answer: SummaryPoint[];
  notInPaper: boolean;
};

const ASK_STAGES = ["Reading paper", "Checking quotes", "Done"];

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function formatQuestionDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString().slice(0, 10);
}

async function parseAskResponse(
  response: Response,
): Promise<ApiResult<AskAnswerPayload>> {
  try {
    const json = (await response.json()) as ApiResult<AskAnswerPayload>;
    if (json && typeof json.ok === "boolean") {
      return json;
    }
  } catch {
    // Fall through to fallback error.
  }

  return {
    ok: false,
    error: {
      code: response.status === 429 ? "RATE_LIMITED" : "AI_FAILED",
      message:
        response.status === 429
          ? "Too many requests right now."
          : "The question service returned an unexpected response.",
    },
  };
}

/**
 * Paper-grounded Q&A correspondence tab calling `POST /api/ask`,
 * displaying previous questions newest first with RefNumerals, Sidenotes, and "The paper does not say."
 */
export function AskTab({
  paperId,
  hasPdf,
  isFixture = false,
  initialQuestions,
  onOpenBottomSheet,
  onSeeInPaper,
}: AskTabProps) {
  const router = useRouter();
  const [questions, setQuestions] = useState<QuestionRow[]>(initialQuestions);
  const [questionText, setQuestionText] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [stageIndex, setStageIndex] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [apiError, setApiError] = useState<ApiError | null>(null);
  const [activeEvidenceIndex, setActiveEvidenceIndex] = useState<number | null>(
    null,
  );

  const timerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
    };
  }, []);

  const isAsking = stageIndex !== null;

  // Assign sequential 1-based RefNumeral indices across all visible answers.
  const evidenceBundle = useMemo(() => {
    const items: IndexedEvidence[] = [];
    const byKey = new Map<string, IndexedEvidence>();

    for (const q of questions) {
      if (q.answer.notInPaper) continue;
      for (const point of q.answer.answer) {
        if (point.provenance === "paper" && point.evidence) {
          const entry: IndexedEvidence = {
            index: items.length + 1,
            pointId: `${q.id}-${point.id}`,
            sectionLabel: "Ask",
            evidence: point.evidence,
          };
          items.push(entry);
          byKey.set(entry.pointId, entry);
        }
      }
    }

    return { items, byKey };
  }, [questions]);

  const {
    gridRef,
    asideRef,
    registerAnchorRef,
    registerNumeralRef,
    registerNoteRef,
    positions,
    asideMinHeight,
    connector,
    noteRefs,
  } = useMarginaliaLayout(evidenceBundle.items, activeEvidenceIndex, true);

  function stopTimer() {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  function handleSelectEvidence(entry: IndexedEvidence) {
    const isWide =
      typeof window !== "undefined" &&
      window.matchMedia("(min-width: 1200px)").matches;

    if (isWide) {
      setActiveEvidenceIndex(entry.index);
      const noteEl = noteRefs.current.get(entry.index);
      if (noteEl) {
        const reduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        noteEl.scrollIntoView({
          behavior: reduced ? "auto" : "smooth",
          block: "nearest",
        });
      }
      return;
    }

    onOpenBottomSheet(entry);
  }

  async function submitQuestion() {
    const trimmed = questionText.trim();
    if (!trimmed) {
      setValidationError("Enter a question about this paper.");
      return;
    }
    if (trimmed.length > 500) {
      setValidationError("Questions must be 500 characters or fewer.");
      return;
    }
    if (!hasPdf || isFixture || isAsking) return;

    setValidationError(null);
    setApiError(null);
    setElapsedSeconds(0);
    setStageIndex(0);

    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
    }
    timerRef.current = window.setInterval(() => {
      if (mountedRef.current) {
        setElapsedSeconds((prev) => prev + 1);
      }
    }, 1000);

    try {
      let result: ApiResult<AskAnswerPayload>;
      try {
        const response = await fetch("/api/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ paperId, question: trimmed }),
        });
        result = await parseAskResponse(response);
      } catch {
        result = {
          ok: false,
          error: {
            code: "AI_FAILED",
            message: "Network request failed while reaching the server.",
          },
        };
      }

      if (!mountedRef.current) return;

      if (!result.ok) {
        stopTimer();
        setStageIndex(null);
        setApiError(result.error);
        return;
      }

      setStageIndex(1);
      const reduced = prefersReducedMotion();
      if (!reduced) {
        await waitMs(220);
        if (!mountedRef.current) return;
      }

      stopTimer();
      setStageIndex(2);
      if (!reduced) {
        await waitMs(140);
        if (!mountedRef.current) return;
      }

      const newRow: QuestionRow = {
        id: `local-${Date.now()}`,
        paper_id: paperId,
        user_id: "",
        question: trimmed,
        answer: result.data,
        created_at: new Date().toISOString(),
      };

      setQuestions((prev) => [newRow, ...prev]);
      setQuestionText("");
      setStageIndex(null);
      router.refresh();
    } catch {
      if (!mountedRef.current) return;
      stopTimer();
      setStageIndex(null);
      setApiError({
        code: "AI_FAILED",
        message: "An unexpected error occurred while answering your question.",
      });
    }
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitQuestion();
  }

  const errorDetails = apiError
    ? describeApiError(apiError, {
        alreadyUploaded: true,
        loginNext: `/paper/${paperId}?depth=ask`,
      })
    : null;

  return (
    <div
      ref={gridRef}
      className={`relative grid grid-cols-1 gap-8 min-[1200px]:grid-cols-[200px_minmax(0,68ch)_300px] min-[1200px]:justify-between ${styles.printGrid}`}
    >
      <aside aria-label="Correspondence index" className={`hidden min-[1200px]:block ${styles.printHide}`}>
        <div className="sticky top-6 flex flex-col gap-2 border-t border-rule pt-3">
          <span className="t-label text-graphite">Correspondence</span>
          <span className="t-mono text-ink">
            {questions.length}{" "}
            {questions.length === 1 ? "exchange" : "exchanges"}
          </span>
          <p className="t-ui text-[0.8125rem] text-graphite">
            Answers cite verbatim quotes from the PDF or state when the paper is
            silent.
          </p>
        </div>
      </aside>

      <div className="flex min-w-0 max-w-[68ch] flex-col gap-8">
        <form onSubmit={handleFormSubmit} className={`flex flex-col gap-4 ${styles.printHide}`}>
          <Textarea
            label="Ask this paper"
            placeholder="What sample size did the authors use, or how was baseline performance measured?"
            rows={3}
            maxLength={500}
            value={questionText}
            disabled={!hasPdf || isFixture || isAsking}
            error={validationError ?? undefined}
            hint={`${questionText.trim().length} / 500 characters`}
            onChange={(event) => {
              setQuestionText(event.target.value);
              if (validationError) setValidationError(null);
            }}
          />

          {!hasPdf || isFixture ? (
            <Note variant="info" title="PDF required">
              Questions are answered directly from the stored PDF. Upload a
              paper through New summary to ask questions.
            </Note>
          ) : (
            <div className="flex flex-wrap items-center gap-4">
              <Button
                type="submit"
                variant="primary"
                size="md"
                arrow
                loading={isAsking}
                disabled={isAsking}
              >
                Ask paper
              </Button>
            </div>
          )}

          {isAsking ? (
            <div
              aria-live="polite"
              className="flex flex-col gap-3 rounded-[var(--radius-2)] border border-rule bg-surface p-5"
            >
              <div className="flex items-baseline justify-between gap-4">
                <span className="t-label text-graphite">
                  Consulting manuscript
                </span>
                <span className="t-mono text-ink">
                  {formatElapsedTime(elapsedSeconds)}
                </span>
              </div>
              <ProgressLine
                stages={ASK_STAGES}
                current={stageIndex}
                label="Question progress"
              />
            </div>
          ) : null}

          {errorDetails ? (
            <Note variant="error" title={errorDetails.title}>
              <p>{errorDetails.message}</p>
              {errorDetails.actionHref && errorDetails.actionLabel ? (
                <div className="mt-3">
                  <Link
                    href={errorDetails.actionHref}
                    className={buttonClassName({
                      variant: "secondary",
                      size: "sm",
                    })}
                  >
                    {errorDetails.actionLabel}
                  </Link>
                </div>
              ) : (
                <div className="mt-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    arrow
                    onClick={() => void submitQuestion()}
                  >
                    Try again
                  </Button>
                </div>
              )}
            </Note>
          ) : null}
        </form>

        <section
          aria-label="Previous questions"
          className="border-t-[length:var(--rule-hairline)] border-rule pt-6"
        >
          <div className="mb-5 flex items-baseline justify-between gap-4">
            <h2 className="t-label text-ink">Previous questions</h2>
            <span className="t-mono text-graphite">
              {questions.length}{" "}
              {questions.length === 1 ? "entry" : "entries"}
            </span>
          </div>

          {questions.length === 0 ? (
            <p className="t-reading text-graphite">
              No questions asked yet. Your correspondence with this paper will
              appear here, newest first.
            </p>
          ) : (
            <ol className="flex flex-col divide-y divide-rule border-y border-rule">
              {questions.map((entry) => (
                <li key={entry.id} className="flex flex-col gap-4 py-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <h3 className="t-label text-ink">{entry.question}</h3>
                    <span className="t-mono shrink-0 text-[0.75rem] text-graphite">
                      {formatQuestionDate(entry.created_at)}
                    </span>
                  </div>

                  {entry.answer.notInPaper ? (
                    <p className="t-reading border-l-[length:var(--rule-heavy)] border-brass pl-4 text-ink">
                      The paper does not say.
                    </p>
                  ) : (
                    <ul className="flex flex-col gap-4">
                      {entry.answer.answer.map((point) => {
                        const key = `${entry.id}-${point.id}`;
                        const indexed = evidenceBundle.byKey.get(key);

                        if (point.provenance === "ai") {
                          return (
                            <li key={key}>
                              <p className="t-reading text-ink">
                                <span
                                  aria-hidden="true"
                                  className="mr-2 inline-block h-[9px] w-[9px] shrink-0 border border-oxblood align-middle"
                                />
                                <span className="sr-only">
                                  AI explanation:{" "}
                                </span>
                                <AiText>{point.text}</AiText>
                              </p>
                            </li>
                          );
                        }

                        const isActive =
                          indexed !== undefined &&
                          activeEvidenceIndex === indexed.index;

                        return (
                          <li
                            key={key}
                            ref={(node) => {
                              if (indexed) {
                                registerAnchorRef(indexed.index, node);
                              }
                            }}
                          >
                            <p
                              className="t-reading text-ink"
                              aria-describedby={
                                indexed
                                  ? `ask-sidenote-${indexed.index}`
                                  : undefined
                              }
                            >
                              <span>{point.text}</span>
                              {indexed ? (
                                <span
                                  ref={(node) => {
                                    registerNumeralRef(indexed.index, node);
                                  }}
                                  className="inline-flex align-baseline"
                                >
                                  <RefNumeral
                                    index={indexed.index}
                                    page={indexed.evidence.page}
                                    active={isActive}
                                    aria-describedby={`ask-sidenote-${indexed.index}`}
                                    onMouseEnter={() =>
                                      setActiveEvidenceIndex(indexed.index)
                                    }
                                    onMouseLeave={() =>
                                      setActiveEvidenceIndex(null)
                                    }
                                    onFocus={() =>
                                      setActiveEvidenceIndex(indexed.index)
                                    }
                                    onBlur={() => setActiveEvidenceIndex(null)}
                                    onClick={() =>
                                      handleSelectEvidence(indexed)
                                    }
                                  />
                                </span>
                              ) : null}
                            </p>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <aside
        ref={asideRef}
        aria-label="Answer evidence marginalia"
        style={asideMinHeight ? { minHeight: `${asideMinHeight}px` } : undefined}
        className={`relative hidden min-[1200px]:block ${styles.printMarginalia}`}
      >
        {evidenceBundle.items.length > 0 ? (
          <h2 className={`t-label mb-4 ${styles.printOnly}`}>Footnotes</h2>
        ) : null}

        {evidenceBundle.items.map((item) => {
          const top = positions.get(item.index);
          return (
            <div
              key={item.pointId}
              ref={(node) => registerNoteRef(item.index, node)}
              className={styles.printFootnoteItem}
              style={
                top !== undefined
                  ? {
                      position: "absolute",
                      top: `${top}px`,
                      left: 0,
                      right: 0,
                    }
                  : { position: "relative", marginBottom: "16px" }
              }
              onFocus={() => setActiveEvidenceIndex(item.index)}
              onBlur={() => setActiveEvidenceIndex(null)}
            >
              <Sidenote
                id={`ask-sidenote-${item.index}`}
                index={item.index}
                section={item.sectionLabel}
                quote={item.evidence.quote}
                page={item.evidence.page}
                verified={item.evidence.verified}
                active={activeEvidenceIndex === item.index}
                onMouseEnter={() => setActiveEvidenceIndex(item.index)}
                onMouseLeave={() => setActiveEvidenceIndex(null)}
                onSeeInPaper={() => onSeeInPaper(item)}
              />
            </div>
          );
        })}
      </aside>

      <svg
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible min-[1200px]:block ${styles.printHide}`}
      >
        {connector ? (
          <line
            x1={connector.x1}
            y1={connector.y1}
            x2={connector.x2}
            y2={connector.y2}
            stroke="var(--brass)"
            strokeWidth={1}
            className={`transition-opacity duration-[160ms] ease-[var(--ease-in)] motion-reduce:transition-none ${
              activeEvidenceIndex !== null ? "opacity-100" : "opacity-0"
            }`}
          />
        ) : null}
      </svg>
    </div>
  );
}
