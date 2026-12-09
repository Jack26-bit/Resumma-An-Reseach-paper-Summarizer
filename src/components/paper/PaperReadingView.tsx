"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  BottomSheet,
  BottomSheetContent,
  ProvenanceLegend,
  Rule,
  Select,
  Sidenote,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  buttonClassName,
} from "@/components/ui";
import type { PaperRow, QuestionRow, SummaryRow } from "@/lib/data/types";
import type { Depth, PaperSummary } from "@/lib/types";
import { MissingDepthPanel } from "./MissingDepthPanel";
import { SECTION_META } from "./sections";
import { SummaryColumn } from "./SummaryColumn";
import {
  collectIndexedEvidence,
  type IndexedEvidence,
} from "./summary-utils";
import { useMarginaliaLayout } from "./useMarginaliaLayout";

export type ReadingTab = Depth | "ask";

export interface PaperReadingViewProps {
  paper: PaperRow;
  summaries: SummaryRow[];
  initialQuestions: QuestionRow[];
  initialTab?: ReadingTab;
  isFixture?: boolean;
}

const DEPTH_TABS: readonly { value: Depth; label: string }[] = [
  { value: "skim", label: "Skim" },
  { value: "understand", label: "Understand" },
  { value: "reproduce", label: "Reproduce" },
];

function formatYearLabel(paper: PaperRow, summary?: PaperSummary): string {
  const year = paper.year?.trim() || summary?.year?.trim();
  return year || "Year unrecorded";
}

function formatPagesLabel(pageCount: number | null): string {
  if (pageCount === null || pageCount <= 0) return "Pages unrecorded";
  return `${pageCount}\u00A0${pageCount === 1 ? "page" : "pages"}`;
}

function formatCallCode(id: string): string {
  return id.replace(/-/g, "").slice(0, 6).toUpperCase();
}

function formatAuthorsLine(paper: PaperRow, summary?: PaperSummary): string {
  const list =
    paper.authors.length > 0 ? paper.authors : (summary?.authors ?? []);
  const cleaned = list.map((a) => a.trim()).filter(Boolean);
  return cleaned.length > 0 ? cleaned.join(", ") : "Authors not listed";
}

function pickInitialTab(
  summaries: SummaryRow[],
  requested?: ReadingTab,
): ReadingTab {
  if (requested) return requested;
  if (summaries.some((s) => s.depth === "understand")) return "understand";
  if (summaries.length > 0) return summaries[0].depth;
  return "understand";
}

interface DepthReadingGridProps {
  summary: PaperSummary;
  tocOptions: Array<{ id: string; label: string }>;
  selectedSectionId: string;
  onContentsChange: (targetId: string) => void;
  onOpenBottomSheet: (entry: IndexedEvidence) => void;
}

function DepthReadingGrid({
  summary,
  tocOptions,
  selectedSectionId,
  onContentsChange,
  onOpenBottomSheet,
}: DepthReadingGridProps) {
  const [activeEvidenceIndex, setActiveEvidenceIndex] = useState<number | null>(
    null,
  );

  const evidence = useMemo(() => collectIndexedEvidence(summary), [summary]);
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
  } = useMarginaliaLayout(evidence.items, activeEvidenceIndex, true);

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

  return (
    <>
      <div className="mb-6 min-[1200px]:hidden">
        <div className="max-w-xs">
          <Select
            label="Contents"
            value={selectedSectionId}
            onChange={(event) => onContentsChange(event.target.value)}
          >
            {tocOptions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div
        ref={gridRef}
        className="relative grid grid-cols-1 gap-8 min-[1200px]:grid-cols-[200px_minmax(0,68ch)_300px] min-[1200px]:justify-between"
      >
        <aside
          aria-label="Section contents"
          className="hidden min-[1200px]:block"
        >
          <nav className="sticky top-6 flex flex-col gap-1 border-t border-rule pt-3">
            {tocOptions.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="py-1.5 font-sans text-[0.875rem] text-graphite transition-colors duration-[var(--duration-fast)] hover:text-ink"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </aside>

        <SummaryColumn
          summary={summary}
          indexByPointId={evidence.indexByPointId}
          activeEvidenceIndex={activeEvidenceIndex}
          onHighlightEvidence={setActiveEvidenceIndex}
          onSelectEvidence={handleSelectEvidence}
          registerAnchorRef={registerAnchorRef}
          registerNumeralRef={registerNumeralRef}
        />

        <aside
          ref={asideRef}
          aria-label="Marginalia"
          style={asideMinHeight ? { minHeight: `${asideMinHeight}px` } : undefined}
          className="relative hidden min-[1200px]:block"
        >
          {evidence.items.map((item) => {
            const top = positions.get(item.index);
            return (
              <div
                key={item.pointId}
                ref={(node) => registerNoteRef(item.index, node)}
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
                  id={`sidenote-${item.index}`}
                  index={item.index}
                  section={item.sectionLabel}
                  quote={item.evidence.quote}
                  page={item.evidence.page}
                  verified={item.evidence.verified}
                  active={activeEvidenceIndex === item.index}
                  onMouseEnter={() => setActiveEvidenceIndex(item.index)}
                  onMouseLeave={() => setActiveEvidenceIndex(null)}
                />
              </div>
            );
          })}
        </aside>

        {/* 1px brass connector linking active RefNumeral to its Sidenote */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible min-[1200px]:block"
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
    </>
  );
}

/**
 * Annotated scholarly reading view for `/paper/[id]`.
 */
export function PaperReadingView({
  paper,
  summaries: initialSummaries,
  initialQuestions,
  initialTab,
  isFixture = false,
}: PaperReadingViewProps) {
  const router = useRouter();
  const [summaries, setSummaries] = useState<SummaryRow[]>(initialSummaries);
  const [activeTab, setActiveTab] = useState<ReadingTab>(() =>
    pickInitialTab(initialSummaries, initialTab),
  );
  const [selectedSectionId, setSelectedSectionId] = useState("sec-tldr");
  const [sheetEvidence, setSheetEvidence] = useState<IndexedEvidence | null>(
    null,
  );

  const summaryByDepth = useMemo(() => {
    const map = new Map<Depth, PaperSummary>();
    for (const row of summaries) {
      map.set(row.depth, row.content);
    }
    return map;
  }, [summaries]);

  const activeSummary =
    activeTab === "ask"
      ? (summaryByDepth.get("understand") ?? summaries[0]?.content)
      : summaryByDepth.get(activeTab);

  const fallbackSummary = activeSummary ?? summaries[0]?.content;
  const resolvedTitle =
    paper.title?.trim() ||
    fallbackSummary?.title?.trim() ||
    "Untitled manuscript";

  const yearLabel = formatYearLabel(paper, fallbackSummary);
  const pagesLabel = formatPagesLabel(paper.page_count);
  const callCode = formatCallCode(paper.id);
  const authorsLine = formatAuthorsLine(paper, fallbackSummary);

  const tocOptions = [
    { id: "sec-tldr", label: "TL;DR" },
    ...SECTION_META.map((sec) => ({
      id: `sec-${sec.key}`,
      label: `§ ${sec.number} ${sec.label}`,
    })),
    { id: "sec-key-terms", label: "Key terms" },
    { id: "sec-not-reported", label: "Not reported" },
  ];

  function handleContentsChange(targetId: string) {
    setSelectedSectionId(targetId);
    const el = document.getElementById(targetId);
    if (el) {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      el.scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        block: "start",
      });
    }
  }

  function handleDepthGenerated(depth: Depth, generated: PaperSummary) {
    setSummaries((prev) => {
      const filtered = prev.filter((row) => row.depth !== depth);
      return [
        ...filtered,
        {
          id: `generated-${depth}`,
          paper_id: paper.id,
          user_id: paper.user_id,
          depth,
          content: generated,
          model: null,
          prompt_version: null,
          created_at: new Date().toISOString(),
        },
      ];
    });
    router.refresh();
  }

  return (
    <article className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/library"
          className={buttonClassName({ variant: "quiet", size: "sm" })}
        >
          ← Library
        </Link>
        {isFixture ? (
          <span className="t-mono text-graphite">
            DEVELOPMENT FIXTURE PREVIEW
          </span>
        ) : null}
      </div>

      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <span className="t-label text-graphite">
            {yearLabel} · {pagesLabel}
          </span>
          <span aria-hidden="true" className="t-mono text-graphite">
            ·
          </span>
          <span className="t-mono text-graphite">CALL {callCode}</span>
        </div>

        <h1 className="font-serif text-[clamp(2.25rem,1.9rem+1.1vw,2.75rem)] font-semibold leading-[1.16] tracking-[-0.01em] text-ink">
          {resolvedTitle}
        </h1>

        <p className="font-serif text-[1.125rem] leading-[1.45] text-graphite">
          {authorsLine}
        </p>
      </header>

      <Rule className="my-6" />

      <Tabs
        value={activeTab}
        onValueChange={(val) => {
          setSheetEvidence(null);
          setActiveTab(val as ReadingTab);
        }}
      >
        <TabsList aria-label="Paper reading depth and questions">
          {DEPTH_TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
          <TabsTrigger value="ask">Ask</TabsTrigger>
        </TabsList>

        <ProvenanceLegend className="mt-4" />

        {DEPTH_TABS.map((tab) => {
          const summary = summaryByDepth.get(tab.value);
          return (
            <TabsContent key={tab.value} value={tab.value} className="pt-8">
              {summary ? (
                <DepthReadingGrid
                  summary={summary}
                  tocOptions={tocOptions}
                  selectedSectionId={selectedSectionId}
                  onContentsChange={handleContentsChange}
                  onOpenBottomSheet={setSheetEvidence}
                />
              ) : (
                <MissingDepthPanel
                  paperId={paper.id}
                  depth={tab.value}
                  hasPdf={Boolean(paper.file_path) && !isFixture}
                  onGenerated={handleDepthGenerated}
                />
              )}
            </TabsContent>
          );
        })}

        <TabsContent value="ask" className="pt-8">
          <div className="max-w-[68ch]">
            <p className="t-reading text-graphite">
              Ask this paper ({initialQuestions.length} saved{" "}
              {initialQuestions.length === 1 ? "question" : "questions"}).
            </p>
          </div>
        </TabsContent>
      </Tabs>

      {/* Mobile & tablet sidenote sheet */}
      <BottomSheet
        open={sheetEvidence !== null}
        onOpenChange={(open) => {
          if (!open) setSheetEvidence(null);
        }}
      >
        {sheetEvidence ? (
          <BottomSheetContent
            title={`Evidence ${sheetEvidence.index}`}
            description={`${sheetEvidence.sectionLabel} · ${
              sheetEvidence.evidence.page !== null
                ? `p. ${sheetEvidence.evidence.page}`
                : "page unrecorded"
            }`}
          >
            <Sidenote
              index={sheetEvidence.index}
              section={sheetEvidence.sectionLabel}
              quote={sheetEvidence.evidence.quote}
              page={sheetEvidence.evidence.page}
              verified={sheetEvidence.evidence.verified}
              active
            />
          </BottomSheetContent>
        ) : null}
      </BottomSheet>
    </article>
  );
}
