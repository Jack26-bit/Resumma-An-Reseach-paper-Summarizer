"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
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
import { collectIndexedEvidence } from "./summary-utils";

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

/**
 * Annotated scholarly reading view for `/paper/[id]`.
 * Steps 5–6 render the header, tabs, provenance legend, three-column reading grid,
 * summary body, and on-demand depth generation; Steps 7–11 add aligned marginalia,
 * scroll-tracked section rail, source drawer, Ask tab, and export/print.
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
  const [activeEvidenceIndex, setActiveEvidenceIndex] = useState<number | null>(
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
          setActiveEvidenceIndex(null);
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
          const evidence = summary ? collectIndexedEvidence(summary) : null;

          return (
            <TabsContent key={tab.value} value={tab.value} className="pt-8">
              {summary && evidence ? (
                <>
                  <div className="mb-6 min-[1200px]:hidden">
                    <div className="max-w-xs">
                      <Select
                        label="Contents"
                        value={selectedSectionId}
                        onChange={(event) =>
                          handleContentsChange(event.target.value)
                        }
                      >
                        {tocOptions.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.label}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-8 min-[1200px]:grid-cols-[200px_minmax(0,68ch)_300px] min-[1200px]:justify-between">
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
                      onSelectEvidence={(entry) =>
                        setActiveEvidenceIndex(entry.index)
                      }
                    />

                    <aside
                      aria-label="Marginalia"
                      className="hidden min-[1200px]:block"
                    >
                      <div className="flex flex-col gap-6">
                        {evidence.items.map((item) => (
                          <Sidenote
                            key={item.pointId}
                            id={`sidenote-${item.index}`}
                            index={item.index}
                            section={item.sectionLabel}
                            quote={item.evidence.quote}
                            page={item.evidence.page}
                            verified={item.evidence.verified}
                            active={activeEvidenceIndex === item.index}
                            onMouseEnter={() =>
                              setActiveEvidenceIndex(item.index)
                            }
                            onMouseLeave={() => setActiveEvidenceIndex(null)}
                          />
                        ))}
                      </div>
                    </aside>
                  </div>
                </>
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
    </article>
  );
}
