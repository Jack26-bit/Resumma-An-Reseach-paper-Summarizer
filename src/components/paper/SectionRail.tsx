"use client";

import { useEffect, useMemo, useState, type MouseEvent } from "react";
import type { PaperSummary } from "@/lib/types";
import { SECTION_META } from "./sections";

export interface TocItem {
  id: string;
  label: string;
  count: number;
}

export function buildTocItems(summary: PaperSummary): TocItem[] {
  const sectionCounts = new Map(
    summary.sections.map((section) => [section.key, section.points.length]),
  );

  return [
    { id: "sec-tldr", label: "TL;DR", count: 1 },
    ...SECTION_META.map((meta) => ({
      id: `sec-${meta.key}`,
      label: `${meta.number}. ${meta.label}`,
      count: sectionCounts.get(meta.key) ?? 0,
    })),
    { id: "sec-key-terms", label: "Key terms", count: summary.keyTerms.length },
    {
      id: "sec-not-reported",
      label: "Not reported",
      count: summary.notReported.length,
    },
  ];
}

export function scrollToSection(sectionId: string): void {
  const target = document.getElementById(sectionId);
  if (!target) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({
    behavior: reduced ? "auto" : "smooth",
    block: "start",
  });
}

export interface SectionRailProps {
  items: TocItem[];
  activeId: string;
  onSelect: (id: string) => void;
}

/**
 * Sticky left-margin section rail displaying all summary sections with mono point counts,
 * active oxblood + 2px brass bar tracking, and reduced-motion-aware smooth scrolling.
 */
export function SectionRail({ items, activeId, onSelect }: SectionRailProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>, id: string) {
    event.preventDefault();
    onSelect(id);
    scrollToSection(id);
  }

  return (
    <aside aria-label="Section contents" className="hidden min-[1200px]:block">
      <nav
        aria-label="Summary sections"
        className="sticky top-6 flex flex-col border-t-[length:var(--rule-hairline)] border-rule pt-3"
      >
        <span className="t-label mb-2 pl-3 text-graphite">Contents</span>
        <ul className="flex flex-col gap-0.5">
          {items.map((item) => {
            const isActive = item.id === activeId;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={isActive ? "location" : undefined}
                  onClick={(event) => handleClick(event, item.id)}
                  className={`flex items-baseline justify-between gap-3 border-l-[length:var(--rule-heavy)] py-1.5 pl-3 pr-1 font-sans text-[0.875rem] transition-colors duration-[var(--duration-fast)] ease-[var(--ease-in)] rounded-r-[var(--radius-2)] focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-2 ${
                    isActive
                      ? "border-brass font-medium text-oxblood"
                      : "border-transparent text-graphite hover:text-ink"
                  }`}
                >
                  <span className="truncate">{item.label}</span>
                  <span className="t-mono shrink-0 text-[0.75rem]">
                    {item.count}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}

/**
 * Tracks which summary section is currently in the reading viewport via IntersectionObserver.
 */
export function useActiveSectionObserver(
  items: TocItem[],
  enabled: boolean,
): [string, (id: string) => void] {
  const ids = useMemo(() => items.map((item) => item.id), [items]);
  const [activeId, setActiveId] = useState<string>(ids[0] ?? "sec-tldr");

  useEffect(() => {
    if (!enabled || ids.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }

    const visibleMap = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id;
          if (entry.isIntersecting) {
            visibleMap.set(id, entry.boundingClientRect.top);
          } else {
            visibleMap.delete(id);
          }
        }

        if (visibleMap.size > 0) {
          const firstVisible = ids.find((id) => visibleMap.has(id));
          if (firstVisible) {
            setActiveId(firstVisible);
          }
        }
      },
      {
        rootMargin: "-12% 0px -65% 0px",
        threshold: [0, 0.25, 0.5],
      },
    );

    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [enabled, ids]);

  return [activeId, setActiveId];
}
