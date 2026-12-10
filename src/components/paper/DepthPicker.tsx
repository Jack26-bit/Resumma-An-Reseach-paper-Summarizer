"use client";

import { useId, useRef, type KeyboardEvent } from "react";
import type { Depth } from "@/lib/types";
import { DEPTH_OPTIONS } from "./depths";

export interface DepthPickerProps {
  value: Depth;
  onChange: (depth: Depth) => void;
  disabled?: boolean;
}

/**
 * Three-column typeset reading-depth selector (`radiogroup`) with roman numerals,
 * vertical hairlines, and a 2px oxblood top rule on the selected column.
 */
export function DepthPicker({
  value,
  onChange,
  disabled = false,
}: DepthPickerProps) {
  const headingId = useId();
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function selectIndex(nextIndex: number) {
    const wrapped =
      (nextIndex + DEPTH_OPTIONS.length) % DEPTH_OPTIONS.length;
    const target = DEPTH_OPTIONS[wrapped];
    if (!target || disabled) return;
    onChange(target.value);
    buttonRefs.current[wrapped]?.focus();
  }

  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    if (disabled) return;

    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        event.preventDefault();
        selectIndex(index + 1);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        event.preventDefault();
        selectIndex(index - 1);
        break;
      case "Home":
        event.preventDefault();
        selectIndex(0);
        break;
      case "End":
        event.preventDefault();
        selectIndex(DEPTH_OPTIONS.length - 1);
        break;
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id={headingId} className="t-label text-ink">
          Reading depth
        </h2>
        <span className="t-mono text-graphite">Default: Understand</span>
      </div>

      <div
        role="radiogroup"
        aria-labelledby={headingId}
        className="grid grid-cols-1 divide-y divide-rule border-b-[length:var(--rule-hairline)] border-rule md:grid-cols-3 md:divide-x md:divide-y-0"
      >
        {DEPTH_OPTIONS.map((option, index) => {
          const isSelected = value === option.value;

          return (
            <button
              key={option.value}
              ref={(node) => {
                buttonRefs.current[index] = node;
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              tabIndex={isSelected ? 0 : -1}
              disabled={disabled}
              onClick={() => {
                if (!disabled) onChange(option.value);
              }}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`group flex h-full cursor-pointer flex-col items-start gap-4 px-6 pb-6 text-left transition-colors duration-[var(--duration-fast)] ease-[var(--ease-in)] focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-[-2px] disabled:cursor-not-allowed disabled:opacity-60 ${
                isSelected
                  ? "border-t-[length:var(--rule-heavy)] border-t-oxblood bg-surface pt-6"
                  : "border-t-[length:var(--rule-hairline)] border-t-rule bg-transparent pt-[25px] hover:bg-surface/60"
              }`}
            >
              <div className="flex w-full items-baseline justify-between gap-3">
                <span className="t-mono text-graphite">{option.roman}</span>
                {isSelected ? (
                  <span className="t-label text-oxblood">Selected</span>
                ) : (
                  <span className="t-label text-graphite opacity-0 transition-opacity duration-[var(--duration-fast)] group-hover:opacity-100">
                    Select
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-serif text-[1.625rem] font-semibold leading-[1.2] tracking-[-0.01em] text-ink">
                  {option.name}
                </span>
                <p className="t-ui text-graphite">{option.description}</p>
              </div>

              <ul className="mt-auto w-full divide-y divide-rule border-t border-rule pt-1">
                {option.items.map((item) => (
                  <li
                    key={item}
                    className="py-2.5 font-sans text-[0.875rem] leading-[1.45] text-ink"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </button>
          );
        })}
      </div>
    </div>
  );
}
