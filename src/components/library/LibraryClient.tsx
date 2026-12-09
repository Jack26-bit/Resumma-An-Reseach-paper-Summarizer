"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import {
  Button,
  Eyebrow,
  Input,
  Note,
  Rule,
  Select,
  Tabs,
  TabsList,
  TabsTrigger,
  buttonClassName,
} from "@/components/ui";
import type { PaperListItem } from "@/lib/data/papers";
import type { ApiResult } from "@/lib/types";
import { CatalogueCard } from "./CatalogueCard";
import { PaperListTable } from "./PaperListTable";

export type LibraryViewMode = "cards" | "list";
export type LibrarySortKey = "added" | "title" | "year";

const VIEW_STORAGE_KEY = "resumma-library-view";
const VIEW_CHANGE_EVENT = "resumma-library-view-change";

function readStoredView(): LibraryViewMode {
  try {
    const raw = window.localStorage.getItem(VIEW_STORAGE_KEY);
    return raw === "list" ? "list" : "cards";
  } catch {
    return "cards";
  }
}

function writeStoredView(mode: LibraryViewMode): void {
  try {
    window.localStorage.setItem(VIEW_STORAGE_KEY, mode);
    window.dispatchEvent(new Event(VIEW_CHANGE_EVENT));
  } catch {
    // Ignore storage restrictions in private browsing / sandboxed contexts.
  }
}

function subscribeViewMode(onStoreChange: () => void): () => void {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === VIEW_STORAGE_KEY) {
      onStoreChange();
    }
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(VIEW_CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(VIEW_CHANGE_EVENT, onStoreChange);
  };
}

function parseSortableYear(year: string | null): number {
  if (!year) return -1;
  const match = year.match(/\d{4}/);
  return match ? Number(match[0]) : -1;
}

export interface LibraryClientProps {
  initialResult: ApiResult<PaperListItem[]>;
}

/** Interactive reading desk view with Cards/List toggle, search, and sort. */
export function LibraryClient({ initialResult }: LibraryClientProps) {
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<LibrarySortKey>("added");

  const viewMode = useSyncExternalStore<LibraryViewMode>(
    subscribeViewMode,
    readStoredView,
    () => "cards",
  );

  const papers = useMemo(
    () => (initialResult.ok ? initialResult.data : []),
    [initialResult],
  );

  const filteredAndSorted = useMemo(() => {
    const needle = query.trim().toLowerCase();

    const filtered = needle
      ? papers.filter((paper) => {
          const titleMatch = (paper.title ?? "").toLowerCase().includes(needle);
          const authorMatch = paper.authors.some((author) =>
            author.toLowerCase().includes(needle),
          );
          return titleMatch || authorMatch;
        })
      : papers;

    return [...filtered].sort((a, b) => {
      if (sortBy === "title") {
        const titleA = (a.title?.trim() || "Untitled paper").toLowerCase();
        const titleB = (b.title?.trim() || "Untitled paper").toLowerCase();
        const cmp = titleA.localeCompare(titleB);
        if (cmp !== 0) return cmp;
      } else if (sortBy === "year") {
        const yearA = parseSortableYear(a.year);
        const yearB = parseSortableYear(b.year);
        if (yearA !== yearB) return yearB - yearA;
      }
      return (
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    });
  }, [papers, query, sortBy]);

  const isFiltered = query.trim().length > 0;
  const countLabel = isFiltered
    ? `${filteredAndSorted.length} of ${papers.length} ${papers.length === 1 ? "paper" : "papers"}`
    : `${papers.length} ${papers.length === 1 ? "paper" : "papers"}`;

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
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-end">
              <div className="w-full sm:max-w-xs">
                <Input
                  type="search"
                  aria-label="Filter papers by title or author"
                  placeholder="Filter by title or author…"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>

              <div className="w-full sm:w-48">
                <Select
                  aria-label="Sort papers"
                  value={sortBy}
                  onChange={(event) =>
                    setSortBy(event.target.value as LibrarySortKey)
                  }
                >
                  <option value="added">Sort: Added</option>
                  <option value="title">Sort: Title</option>
                  <option value="year">Sort: Year</option>
                </Select>
              </div>
            </div>

            <Tabs
              value={viewMode}
              onValueChange={(value) => {
                if (value === "cards" || value === "list") {
                  writeStoredView(value);
                }
              }}
            >
              <TabsList aria-label="Library view mode">
                <TabsTrigger value="cards">Cards</TabsTrigger>
                <TabsTrigger value="list">List</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {filteredAndSorted.length === 0 ? (
            <div className="flex flex-col items-start gap-3 rounded-[var(--radius-2)] border border-rule bg-surface p-6">
              <p className="t-reading text-graphite">
                No papers match &ldquo;{query.trim()}&rdquo;.
              </p>
              <Button
                variant="quiet"
                size="sm"
                onClick={() => setQuery("")}
              >
                Clear filter
              </Button>
            </div>
          ) : viewMode === "list" ? (
            <PaperListTable papers={filteredAndSorted} />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredAndSorted.map((paper) => (
                <CatalogueCard key={paper.id} paper={paper} />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
