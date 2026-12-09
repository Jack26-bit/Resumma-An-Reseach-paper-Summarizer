"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  Button,
  EmptyState,
  Eyebrow,
  Input,
  Note,
  Rule,
  Select,
  Tabs,
  TabsList,
  TabsTrigger,
  Toast,
  ToastProvider,
  ToastViewport,
  buttonClassName,
} from "@/components/ui";
import {
  deletePaper,
  listPapers,
  type PaperListItem,
} from "@/lib/data/papers";
import type { ApiResult, PaperStatus } from "@/lib/types";
import { CatalogueCard } from "./CatalogueCard";
import { LibraryCardsSkeleton } from "./LibrarySkeleton";
import { PaperListTable } from "./PaperListTable";

export type LibraryViewMode = "cards" | "list";
export type LibrarySortKey = "added" | "title" | "year";

const VIEW_STORAGE_KEY = "resumma-library-view";
const VIEW_CHANGE_EVENT = "resumma-library-view-change";
const UNDO_WINDOW_MS = 6000;
const POLL_INTERVAL_MS = 4000;

interface PendingDeleteToast {
  id: string;
  title: string;
  open: boolean;
}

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

/**
 * Interactive reading desk view with Cards/List toggle, search, sort,
 * EmptyState, Skeleton loading on retry, Error Note with retry, and 6s Undo delete.
 */
export function LibraryClient({ initialResult }: LibraryClientProps) {
  const [result, setResult] = useState<ApiResult<PaperListItem[]>>(initialResult);
  const [isRetrying, setIsRetrying] = useState(false);
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<LibrarySortKey>("added");
  const [pendingDeleteIds, setPendingDeleteIds] = useState<string[]>([]);
  const [settledIds, setSettledIds] = useState<string[]>([]);
  const [toasts, setToasts] = useState<PendingDeleteToast[]>([]);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const deleteTimersRef = useRef<Map<string, number>>(new Map());
  const prevStatusesRef = useRef<Map<string, PaperStatus>>(
    new Map(
      initialResult.ok
        ? initialResult.data.map((paper) => [paper.id, paper.status])
        : [],
    ),
  );

  const viewMode = useSyncExternalStore<LibraryViewMode>(
    subscribeViewMode,
    readStoredView,
    () => "cards",
  );

  const visiblePapers = useMemo(() => {
    if (!result.ok) return [];
    const hidden = new Set(pendingDeleteIds);
    return result.data.filter((paper) => !hidden.has(paper.id));
  }, [result, pendingDeleteIds]);

  const hasSummarizing = useMemo(
    () => visiblePapers.some((paper) => paper.status === "summarizing"),
    [visiblePapers],
  );

  useEffect(() => {
    if (!hasSummarizing) return;

    let cancelled = false;

    const timer = window.setInterval(async () => {
      const fresh = await listPapers();
      if (cancelled || !fresh.ok) return;

      const newlySettled: string[] = [];
      const nextStatuses = new Map<string, PaperStatus>();

      for (const paper of fresh.data) {
        nextStatuses.set(paper.id, paper.status);
        const prevStatus = prevStatusesRef.current.get(paper.id);
        if (prevStatus === "summarizing" && paper.status !== "summarizing") {
          newlySettled.push(paper.id);
        }
      }

      prevStatusesRef.current = nextStatuses;

      if (newlySettled.length > 0) {
        setSettledIds((prev) => [
          ...prev,
          ...newlySettled.filter((id) => !prev.includes(id)),
        ]);
      }

      setResult(fresh);
    }, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [hasSummarizing]);

  const filteredAndSorted = useMemo(() => {
    const needle = query.trim().toLowerCase();

    const filtered = needle
      ? visiblePapers.filter((paper) => {
          const titleMatch = (paper.title ?? "").toLowerCase().includes(needle);
          const authorMatch = paper.authors.some((author) =>
            author.toLowerCase().includes(needle),
          );
          return titleMatch || authorMatch;
        })
      : visiblePapers;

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
  }, [visiblePapers, query, sortBy]);

  async function handleRetry() {
    setIsRetrying(true);
    const fresh = await listPapers();
    if (fresh.ok) {
      prevStatusesRef.current = new Map(
        fresh.data.map((paper) => [paper.id, paper.status]),
      );
    }
    setResult(fresh);
    setIsRetrying(false);
  }

  function handleRequestDelete(paper: PaperListItem) {
    if (deleteTimersRef.current.has(paper.id)) {
      return;
    }

    const titleText = paper.title?.trim() || "Untitled paper";
    setDeleteError(null);
    setPendingDeleteIds((prev) =>
      prev.includes(paper.id) ? prev : [...prev, paper.id],
    );
    setToasts((prev) => [
      ...prev.filter((t) => t.id !== paper.id),
      { id: paper.id, title: titleText, open: true },
    ]);

    const timerId = window.setTimeout(async () => {
      deleteTimersRef.current.delete(paper.id);
      setToasts((prev) => prev.filter((t) => t.id !== paper.id));

      const res = await deletePaper(paper.id);
      if (!res.ok) {
        setPendingDeleteIds((prev) => prev.filter((id) => id !== paper.id));
        setDeleteError(
          `Could not remove \u2018${titleText}\u2019: ${res.error.message}`,
        );
        return;
      }

      setResult((prev) => {
        if (!prev.ok) return prev;
        return {
          ok: true,
          data: prev.data.filter((item) => item.id !== paper.id),
        };
      });
      setPendingDeleteIds((prev) => prev.filter((id) => id !== paper.id));
    }, UNDO_WINDOW_MS);

    deleteTimersRef.current.set(paper.id, timerId);
  }

  function handleUndoDelete(paperId: string) {
    const timerId = deleteTimersRef.current.get(paperId);
    if (timerId !== undefined) {
      window.clearTimeout(timerId);
      deleteTimersRef.current.delete(paperId);
    }

    setPendingDeleteIds((prev) => prev.filter((id) => id !== paperId));
    setToasts((prev) => prev.filter((t) => t.id !== paperId));
  }

  const isFiltered = query.trim().length > 0;
  const countLabel = isFiltered
    ? `${filteredAndSorted.length} of ${visiblePapers.length} ${visiblePapers.length === 1 ? "paper" : "papers"}`
    : `${visiblePapers.length} ${visiblePapers.length === 1 ? "paper" : "papers"}`;

  return (
    <ToastProvider duration={UNDO_WINDOW_MS}>
      <section className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-3">
            <Eyebrow index="§" label="LIBRARY" />
            <div className="flex flex-wrap items-baseline gap-4">
              <h1 className="font-display text-[clamp(2.5rem,2.1rem+1.6vw,3.5rem)] leading-[1.06] tracking-[-0.01em] text-ink">
                Your reading desk
              </h1>
              {result.ok && !isRetrying ? (
                <span className="t-mono text-graphite">{countLabel}</span>
              ) : null}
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

        {deleteError ? (
          <Note variant="error" title="Removal failed" className="mb-6">
            {deleteError}
          </Note>
        ) : null}

        {isRetrying ? (
          <LibraryCardsSkeleton />
        ) : !result.ok ? (
          <Note variant="error" title="Could not load library">
            <p>{result.error.message}</p>
            <div className="mt-3">
              <Button variant="secondary" size="sm" onClick={handleRetry}>
                Retry
              </Button>
            </div>
          </Note>
        ) : visiblePapers.length === 0 ? (
          <EmptyState
            message="Nothing on the desk yet."
            action={
              <Link
                href="/new"
                className={buttonClassName({ variant: "primary" })}
              >
                <span>Summarize your first paper</span>
                <span aria-hidden="true">→</span>
              </Link>
            }
          />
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
              <PaperListTable
                papers={filteredAndSorted}
                onDelete={handleRequestDelete}
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filteredAndSorted.map((paper) => (
                  <CatalogueCard
                    key={paper.id}
                    paper={paper}
                    justSettled={settledIds.includes(paper.id)}
                    onSettled={(settledId) =>
                      setSettledIds((prev) =>
                        prev.filter((id) => id !== settledId),
                      )
                    }
                    onDelete={handleRequestDelete}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          open={toast.open}
          duration={UNDO_WINDOW_MS}
          onOpenChange={(open) => {
            if (!open) {
              setToasts((prev) => prev.filter((item) => item.id !== toast.id));
            }
          }}
          title={`Removed \u2018${toast.title}\u2019`}
          actionLabel="Undo"
          onAction={() => handleUndoDelete(toast.id)}
        />
      ))}
      <ToastViewport />
    </ToastProvider>
  );
}
