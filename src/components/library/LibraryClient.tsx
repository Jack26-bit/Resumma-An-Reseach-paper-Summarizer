"use client";

import Link from "next/link";
import { Eyebrow, Note, Rule, buttonClassName } from "@/components/ui";
import type { PaperListItem } from "@/lib/data/papers";
import type { ApiResult } from "@/lib/types";
import { CatalogueCard } from "./CatalogueCard";

export interface LibraryClientProps {
  initialResult: ApiResult<PaperListItem[]>;
}

/** Interactive reading desk view displaying the user's paper catalogue. */
export function LibraryClient({ initialResult }: LibraryClientProps) {
  const papers = initialResult.ok ? initialResult.data : [];
  const countLabel = `${papers.length} ${papers.length === 1 ? "paper" : "papers"}`;

  return (
    <section className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-3">
          <Eyebrow index="§" label="LIBRARY" />
          <div className="flex flex-wrap items-baseline gap-4">
            <h1 className="font-display text-[clamp(2.5rem,2.1rem+1.6vw,3.5rem)] leading-[1.06] tracking-[-0.01em] text-ink">
              Your reading desk
            </h1>
            <span className="t-mono text-graphite">{countLabel}</span>
          </div>
        </div>

        <Link
          href="/new"
          className={buttonClassName({ variant: "primary" })}
        >
          <span>New summary</span>
          <span aria-hidden="true">→</span>
        </Link>
      </header>

      <Rule className="my-6" />

      {!initialResult.ok ? (
        <Note variant="error" title="Could not load library">
          {initialResult.error.message}
        </Note>
      ) : papers.length === 0 ? (
        <p className="t-reading text-graphite">
          No papers on the desk yet. Start by uploading a PDF.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {papers.map((paper) => (
            <CatalogueCard key={paper.id} paper={paper} />
          ))}
        </div>
      )}
    </section>
  );
}
