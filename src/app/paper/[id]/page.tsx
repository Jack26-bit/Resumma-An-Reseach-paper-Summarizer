import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { Note } from "@/components/ui";
import { SAMPLE_SUMMARY } from "@/components/paper/fixtures/sample-summary";
import {
  PaperReadingView,
  type ReadingTab,
} from "@/components/paper/PaperReadingView";
import { PaperReadingSkeleton } from "@/components/paper/PaperSkeleton";
import { getPaper, getSummaries } from "@/lib/data/papers.server";
import type { PaperRow, QuestionRow, SummaryRow } from "@/lib/data/types";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Paper",
};

export const instant = false;

function parseRequestedTab(raw?: string | string[]): ReadingTab | undefined {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (
    value === "skim" ||
    value === "understand" ||
    value === "reproduce" ||
    value === "ask"
  ) {
    return value;
  }
  return undefined;
}

function buildFixtureRecords(): {
  paper: PaperRow;
  summaries: SummaryRow[];
  questions: QuestionRow[];
} {
  const now = "2025-01-15T00:00:00.000Z";
  return {
    paper: {
      id: "00000000-0000-0000-0000-000000000000",
      user_id: "00000000-0000-0000-0000-000000000000",
      title: SAMPLE_SUMMARY.title,
      authors: SAMPLE_SUMMARY.authors,
      year: SAMPLE_SUMMARY.year,
      file_path: null,
      file_size: null,
      page_count: 12,
      status: "ready",
      error: null,
      created_at: now,
    },
    summaries: [
      {
        id: "00000000-0000-0000-0000-000000000001",
        paper_id: "00000000-0000-0000-0000-000000000000",
        user_id: "00000000-0000-0000-0000-000000000000",
        depth: "understand",
        content: SAMPLE_SUMMARY,
        model: null,
        prompt_version: "fixture",
        created_at: now,
      },
    ],
    questions: [],
  };
}

async function PaperFeed({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const requestedTab = parseRequestedTab(query.depth);

  // Temporary development fixture preview while Steps 5–11 are built; removed in Step 12.
  if (id === "fixture") {
    const fixture = buildFixtureRecords();
    return (
      <PaperReadingView
        paper={fixture.paper}
        summaries={fixture.summaries}
        initialQuestions={fixture.questions}
        initialTab={requestedTab}
        isFixture
      />
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/paper/${id}`)}`);
  }

  const paperResult = await getPaper(id);
  if (!paperResult.ok) {
    if (paperResult.error.code === "NOT_FOUND") {
      notFound();
    }
    if (paperResult.error.code === "UNAUTHORIZED") {
      redirect(`/login?next=${encodeURIComponent(`/paper/${id}`)}`);
    }
    return (
      <section className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
        <Note variant="error" title="Could not open paper">
          {paperResult.error.message}
        </Note>
      </section>
    );
  }

  const [summariesResult, questionsQuery] = await Promise.all([
    getSummaries(id),
    supabase
      .from("questions")
      .select("*")
      .eq("paper_id", id)
      .order("created_at", { ascending: false }),
  ]);

  const summaries = summariesResult.ok ? summariesResult.data : [];
  const questions = (questionsQuery.data as QuestionRow[] | null) ?? [];

  return (
    <PaperReadingView
      paper={paperResult.data}
      summaries={summaries}
      initialQuestions={questions}
      initialTab={requestedTab}
    />
  );
}

export default function PaperPage({
  params,
  searchParams,
}: PageProps<"/paper/[id]">) {
  return (
    <Suspense fallback={<PaperReadingSkeleton />}>
      <PaperFeed params={params} searchParams={searchParams} />
    </Suspense>
  );
}
