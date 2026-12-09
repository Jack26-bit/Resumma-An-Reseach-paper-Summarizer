"use client";

import { useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY, type ThemePreference } from "./themeConfig";

const THEME_CHANGE_EVENT = "resumma-theme-change";

const OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: "system", label: "System" },
  { value: "light", label: "Vellum" },
  { value: "dark", label: "Reading Room" },
];

function readTheme(): ThemePreference {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === "light" || stored === "dark") {
      return stored;
    }
  } catch {
    // Ignore storage access errors in restricted environments.
  }
  return "system";
}

function applyTheme(next: ThemePreference) {
  try {
    if (next === "system") {
      window.localStorage.removeItem(THEME_STORAGE_KEY);
    } else {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    }
  } catch {
    // Ignore storage write errors in restricted environments.
  }

  if (next === "system") {
    document.documentElement.removeAttribute("data-theme");
  } else {
    document.documentElement.setAttribute("data-theme", next);
  }

  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(THEME_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(THEME_CHANGE_EVENT, callback);
  };
}

function getServerSnapshot(): ThemePreference {
  return "system";
}

export interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className = "" }: ThemeToggleProps) {
  const preference = useSyncExternalStore(
    subscribe,
    readTheme,
    getServerSnapshot,
  );

  return (
    <div
      role="group"
      aria-label="Reading theme"
      className={`inline-flex items-center border border-rule rounded-[var(--radius-2)] bg-surface ${className}`}
    >
      {OPTIONS.map((option, idx) => {
        const active = preference === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => applyTheme(option.value)}
            className={`cursor-pointer whitespace-nowrap px-2.5 py-1 font-sans text-[0.75rem] leading-[1.3] transition-colors duration-[var(--duration-fast)] ease-[var(--ease-in)] focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-2 ${
              idx > 0
                ? "border-l-[length:var(--rule-hairline)] border-rule"
                : ""
            } ${
              active
                ? "bg-raised font-medium text-ink underline decoration-oxblood decoration-2 underline-offset-4"
                : "text-graphite hover:text-ink"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
