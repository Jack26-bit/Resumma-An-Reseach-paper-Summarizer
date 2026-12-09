"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { IndexedEvidence } from "./summary-utils";

const SIDENOTE_GUTTER_PX = 16;

export interface ConnectorCoords {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/**
 * Measures anchor positions in the reading column and computes collision-free
 * top offsets for marginal sidenotes on wide viewports (>=1200px), plus SVG
 * connector coordinates between the active RefNumeral and its Sidenote.
 */
export function useMarginaliaLayout(
  items: IndexedEvidence[],
  activeIndex: number | null,
  enabled: boolean,
) {
  const gridRef = useRef<HTMLDivElement>(null);
  const asideRef = useRef<HTMLElement>(null);
  const anchorRefs = useRef<Map<number, HTMLElement>>(new Map());
  const numeralRefs = useRef<Map<number, HTMLElement>>(new Map());
  const noteRefs = useRef<Map<number, HTMLElement>>(new Map());

  const [positions, setPositions] = useState<Map<number, number>>(new Map());
  const [asideMinHeight, setAsideMinHeight] = useState<number | undefined>(
    undefined,
  );
  const [connector, setConnector] = useState<ConnectorCoords | null>(null);

  const registerAnchorRef = useCallback(
    (index: number, node: HTMLElement | null) => {
      if (node) {
        anchorRefs.current.set(index, node);
      } else {
        anchorRefs.current.delete(index);
      }
    },
    [],
  );

  const registerNumeralRef = useCallback(
    (index: number, node: HTMLElement | null) => {
      if (node) {
        numeralRefs.current.set(index, node);
      } else {
        numeralRefs.current.delete(index);
      }
    },
    [],
  );

  const registerNoteRef = useCallback(
    (index: number, node: HTMLElement | null) => {
      if (node) {
        noteRefs.current.set(index, node);
      } else {
        noteRefs.current.delete(index);
      }
    },
    [],
  );

  const measurePositions = useCallback(() => {
    const asideEl = asideRef.current;
    if (!enabled || !asideEl || asideEl.offsetParent === null) {
      return;
    }

    const asideRect = asideEl.getBoundingClientRect();
    const nextPositions = new Map<number, number>();
    let previousBottom = 0;

    for (const item of items) {
      const anchorEl = anchorRefs.current.get(item.index);
      const noteEl = noteRefs.current.get(item.index);
      if (!anchorEl || !noteEl) continue;

      const idealTop = Math.max(
        0,
        anchorEl.getBoundingClientRect().top - asideRect.top,
      );
      const resolvedTop =
        previousBottom > 0
          ? Math.max(idealTop, previousBottom + SIDENOTE_GUTTER_PX)
          : idealTop;

      nextPositions.set(item.index, resolvedTop);
      previousBottom = resolvedTop + noteEl.offsetHeight;
    }

    setPositions((prev) => {
      if (prev.size === nextPositions.size) {
        let identical = true;
        for (const [k, v] of nextPositions) {
          if (Math.abs((prev.get(k) ?? -1) - v) > 0.5) {
            identical = false;
            break;
          }
        }
        if (identical) return prev;
      }
      return nextPositions;
    });

    setAsideMinHeight(previousBottom > 0 ? Math.ceil(previousBottom) : undefined);
  }, [enabled, items]);

  const measureConnector = useCallback(() => {
    const gridEl = gridRef.current;
    const asideEl = asideRef.current;
    if (
      !enabled ||
      activeIndex === null ||
      !gridEl ||
      !asideEl ||
      asideEl.offsetParent === null
    ) {
      return;
    }

    const numeralEl = numeralRefs.current.get(activeIndex);
    const noteEl = noteRefs.current.get(activeIndex);
    if (!numeralEl || !noteEl) return;

    const gridRect = gridEl.getBoundingClientRect();
    const numRect = numeralEl.getBoundingClientRect();
    const noteRect = noteEl.getBoundingClientRect();

    setConnector({
      x1: numRect.right - gridRect.left + 4,
      y1: numRect.top + numRect.height / 2 - gridRect.top,
      x2: noteRect.left - gridRect.left - 2,
      y2: noteRect.top + 10 - gridRect.top,
    });
  }, [activeIndex, enabled]);

  useLayoutEffect(() => {
    if (!enabled) return;
    const rafId = window.requestAnimationFrame(() => {
      measurePositions();
      measureConnector();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [enabled, measurePositions, measureConnector]);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;
    const handleUpdate = () => {
      if (!cancelled) {
        measurePositions();
        measureConnector();
      }
    };

    window.addEventListener("resize", handleUpdate);

    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(() => {
        if (!cancelled) {
          measurePositions();
          measureConnector();
        }
      });
    }

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(handleUpdate);
      if (gridRef.current) observer.observe(gridRef.current);
      for (const noteEl of noteRefs.current.values()) {
        observer.observe(noteEl);
      }
    }

    return () => {
      cancelled = true;
      window.removeEventListener("resize", handleUpdate);
      observer?.disconnect();
    };
  }, [enabled, measurePositions, measureConnector]);

  useLayoutEffect(() => {
    if (!enabled || activeIndex === null) return;
    const rafId = window.requestAnimationFrame(() => {
      measureConnector();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [activeIndex, enabled, positions, measureConnector]);

  return {
    gridRef,
    asideRef,
    registerAnchorRef,
    registerNumeralRef,
    registerNoteRef,
    positions,
    asideMinHeight,
    connector,
    noteRefs,
  };
}
