import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { Note, buttonClassName } from "@/components/ui";
import {
  PaperReadingView,
  type ReadingTab,
} from "@/components/paper/PaperReadingView";
import { PaperReadingSkeleton } from "@/components/paper/PaperSkeleton";
import { getPaper, getSummaries } from "@/lib/data/papers.server";
import type { QuestionRow } from "@/lib/data/types";
import { createClient } from "@/lib/supabase/server";
import { io } from "next/cache";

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

  await io();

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
          <p>{paperResult.error.message}</p>
          <div className="mt-4">
            <Link
              href="/library"
              className={buttonClassName({ variant: "secondary", size: "sm" })}
            >
              ← Back to library
            </Link>
          </div>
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
