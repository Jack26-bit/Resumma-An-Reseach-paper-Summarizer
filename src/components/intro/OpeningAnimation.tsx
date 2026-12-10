"use client";

import { useCallback, useEffect, useState } from "react";
import styles from "./opening-animation.module.css";

const SESSION_KEY = "folio:intro-played";
const TOTAL_DURATION_MS = 2720;

/**
 * Full-screen opening title-page sequence ("the press sets the title page").
 * Plays once per browser session on `/`, skips entirely under
 * `prefers-reduced-motion` or unavailable storage, and dismisses immediately on
 * any click, key press, or Skip button activation.
 */
export function OpeningAnimation() {
  const [visible, setVisible] = useState(false);

  const dismiss = useCallback(() => {
    setVisible(false);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === "1") {
        return;
      }
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      return;
    }

    const frameId = window.requestAnimationFrame(() => {
      setVisible(true);
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  useEffect(() => {
    if (!visible) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Tab") return;
      dismiss();
    };

    const timerId = window.setTimeout(() => {
      dismiss();
    }, TOTAL_DURATION_MS);

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      window.clearTimeout(timerId);
    };
  }, [visible, dismiss]);

  if (!visible) {
    return null;
  }

  return (
    <div
      role="presentation"
      onClick={dismiss}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) {
          dismiss();
        }
      }}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center px-6 text-ink ${styles.overlay}`}
    >
      <div
        aria-hidden="true"
        className="flex flex-col items-center text-center"
      >
        <div className={`mb-4 ${styles.wordmarkEnter}`}>
          <span className="font-display text-[48px] leading-none tracking-[-0.01em] text-ink sm:text-[72px]">
            Folio
          </span>
          <sup
            className={`relative -top-[0.7em] ml-1 inline-block font-mono text-[16px] font-medium leading-none [font-variant-numeric:tabular-nums_lining-nums] sm:-top-[0.85em] sm:text-[20px] ${styles.numeralEnter}`}
          >
            <span className="text-ink">1</span>
            <span
              className={`pointer-events-none absolute inset-0 text-brass ${styles.numeralBrassFlash}`}
            >
              1
            </span>
          </sup>
        </div>

        <div className={`h-px w-[240px] bg-brass ${styles.ruleDraw}`} />

        <p
          className={`mt-4 t-label text-graphite ${styles.subtitleEnter}`}
        >
          A research paper summarizer
        </p>
      </div>

      <div
        aria-hidden="true"
        className={`fixed bottom-16 left-1/2 flex w-full max-w-[360px] -translate-x-1/2 flex-col items-center px-6 text-center sm:bottom-10 ${styles.footnoteEnter}`}
      >
        <div className="mb-2.5 h-px w-16 bg-rule" />
        <p className="font-serif text-[15px] italic leading-[1.45] text-ink">
          <span className="t-mono mr-2 not-italic text-[0.75rem] text-graphite">
            1
          </span>
          Every claim, checked against the paper.
        </p>
      </div>

      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          dismiss();
        }}
        className="fixed right-5 bottom-5 z-10 cursor-pointer rounded-[var(--radius-2)] px-2.5 py-1.5 font-sans text-[0.875rem] font-medium text-graphite transition-colors duration-[var(--duration-fast)] ease-[var(--ease-in)] hover:text-ink focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-2 sm:right-8 sm:bottom-8"
      >
        Skip
      </button>
    </div>
  );
}
