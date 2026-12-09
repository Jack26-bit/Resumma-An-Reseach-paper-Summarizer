"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  BottomSheet,
  BottomSheetContent,
  Button,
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
import { AskTab } from "./AskTab";
import { MissingDepthPanel } from "./MissingDepthPanel";
import {
  FailedStatePanel,
  SummarizingStatePanel,
} from "./PaperStatusState";
import {
  SectionRail,
  buildTocItems,
  scrollToSection,
  useActiveSectionObserver,
} from "./SectionRail";
import { SourceDrawer } from "./SourceDrawer";
import { SummaryColumn } from "./SummaryColumn";
import { summaryToMarkdown } from "./markdown-export";
import styles from "./paper.module.css";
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
  onOpenBottomSheet: (entry: IndexedEvidence) => void;
  onSeeInPaper: (entry: IndexedEvidence) => void;
}

function DepthReadingGrid({
  summary,
  onOpenBottomSheet,
  onSeeInPaper,
}: DepthReadingGridProps) {
  const [activeEvidenceIndex, setActiveEvidenceIndex] = useState<number | null>(
    null,
  );

  const tocItems = useMemo(() => buildTocItems(summary), [summary]);
  const [activeSectionId, setActiveSectionId] = useActiveSectionObserver(
    tocItems,
    true,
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
      <div className={`mb-6 min-[1200px]:hidden ${styles.printHide}`}>
        <div className="max-w-xs">
          <Select
            label="Contents"
            value={activeSectionId}
            onChange={(event) => {
              const targetId = event.target.value;
              setActiveSectionId(targetId);
              scrollToSection(targetId);
            }}
          >
            {tocItems.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label} ({item.count})
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div
        ref={gridRef}
        className={`relative grid grid-cols-1 gap-8 min-[1200px]:grid-cols-[200px_minmax(0,68ch)_300px] min-[1200px]:justify-between ${styles.printGrid}`}
      >
        <SectionRail
          items={tocItems}
          activeId={activeSectionId}
          onSelect={setActiveSectionId}
        />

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
          className={`relative hidden min-[1200px]:block ${styles.printMarginalia}`}
        >
          {evidence.items.length > 0 ? (
            <h2 className={`t-label mb-4 ${styles.printOnly}`}>Footnotes</h2>
          ) : null}

          {evidence.items.map((item) => {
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
                  id={`sidenote-${item.index}`}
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

        {/* 1px brass connector linking active RefNumeral to its Sidenote */}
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
    </>
  );
}

/**
 * Annotated scholarly reading view for `/paper/[id]`.
 */
export function PaperReadingView({
  paper: initialPaper,
  summaries: initialSummaries,
  initialQuestions,
  initialTab,
  isFixture = false,
}: PaperReadingViewProps) {
  const router = useRouter();
  const [paper, setPaper] = useState<PaperRow>(initialPaper);
  const [summaries, setSummaries] = useState<SummaryRow[]>(initialSummaries);
  const [activeTab, setActiveTab] = useState<ReadingTab>(() =>
    pickInitialTab(initialSummaries, initialTab),
  );
  const [sheetEvidence, setSheetEvidence] = useState<IndexedEvidence | null>(
    null,
  );
  const [drawerEvidence, setDrawerEvidence] = useState<IndexedEvidence | null>(
    null,
  );
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);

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

  const exportDepth: Depth =
    activeTab === "ask" ? "understand" : activeTab;
  const exportSummary = summaryByDepth.get(exportDepth);

  async function handleCopyMarkdown() {
    if (!exportSummary) return;
    const authorsList =
      paper.authors.length > 0 ? paper.authors : exportSummary.authors;
    const markdown = summaryToMarkdown({
      title: resolvedTitle,
      authors: authorsList,
      year: paper.year ?? exportSummary.year,
      depth: exportDepth,
      summary: exportSummary,
    });

    try {
      await navigator.clipboard.writeText(markdown);
      setCopiedMarkdown(true);
      window.setTimeout(() => setCopiedMarkdown(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted environments.
    }
  }

  function handlePrint() {
    window.print();
  }

  function handleDepthGenerated(depth: Depth, generated: PaperSummary) {
    setPaper((prev) => ({
      ...prev,
      status: "ready",
      error: null,
      title: prev.title ?? generated.title,
      authors: prev.authors.length > 0 ? prev.authors : generated.authors,
      year: prev.year ?? generated.year,
    }));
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

  function handleStatusUpdated(
    nextPaper: PaperRow,
    nextSummaries: SummaryRow[],
  ) {
    setPaper(nextPaper);
    if (nextSummaries.length > 0) {
      setSummaries(nextSummaries);
    }
    router.refresh();
  }

  return (
    <article
      className={`mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 ${styles.printRoot}`}
    >
      <div
        className={`mb-4 flex flex-wrap items-center justify-between gap-3 ${styles.printHide}`}
      >
        <Link
          href="/library"
          className={buttonClassName({ variant: "quiet", size: "sm" })}
        >
          ← Library
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {isFixture ? (
            <span className="t-mono mr-2 text-graphite">
              DEVELOPMENT FIXTURE PREVIEW
            </span>
          ) : null}

          <Button
            variant="secondary"
            size="sm"
            disabled={!exportSummary}
            onClick={handleCopyMarkdown}
          >
            {copiedMarkdown ? "Copied Markdown" : "Copy as Markdown"}
          </Button>
          <Button variant="secondary" size="sm" onClick={handlePrint}>
            Print
          </Button>
        </div>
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
                  onOpenBottomSheet={setSheetEvidence}
                  onSeeInPaper={setDrawerEvidence}
                />
              ) : paper.status === "summarizing" ? (
                <SummarizingStatePanel
                  paper={paper}
                  onStatusChange={handleStatusUpdated}
                />
              ) : paper.status === "failed" ? (
                <FailedStatePanel
                  paper={paper}
                  depth={tab.value}
                  onRecovered={handleDepthGenerated}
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
          <AskTab
            paperId={paper.id}
            hasPdf={Boolean(paper.file_path)}
            isFixture={isFixture}
            initialQuestions={initialQuestions}
            onOpenBottomSheet={setSheetEvidence}
            onSeeInPaper={setDrawerEvidence}
          />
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
              onSeeInPaper={() => {
                const target = sheetEvidence;
                setSheetEvidence(null);
                setDrawerEvidence(target);
              }}
            />
          </BottomSheetContent>
        ) : null}
      </BottomSheet>

      {/* Source page drawer with hand-drawn SVG quote highlighter */}
      <SourceDrawer
        paperId={paper.id}
        paperTitle={resolvedTitle}
        hasPdf={Boolean(paper.file_path)}
        isFixture={isFixture}
        target={drawerEvidence}
        onClose={() => setDrawerEvidence(null)}
      />
    </article>
  );
}
