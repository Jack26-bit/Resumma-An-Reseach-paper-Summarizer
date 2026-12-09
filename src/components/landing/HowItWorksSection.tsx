import type { CSSProperties } from "react";
import { Eyebrow } from "@/components/ui";
import { SPECIMEN, findSpecimenPoint } from "@/content/specimen";

const READING_ROOM_PANEL_VARS = {
  "--surface": "#1B1914",
  "--color-surface": "#1B1914",
  "--ink": "#ECE6D8",
  "--color-ink": "#ECE6D8",
  "--graphite": "#A9A193",
  "--color-graphite": "#A9A193",
  "--rule": "#34302A",
  "--color-rule": "#34302A",
  "--brass": "#C2A05E",
  "--color-brass": "#C2A05E",
  "--verdigris": "#6FA79E",
  "--color-verdigris": "#6FA79E",
} as CSSProperties;

interface StepItem {
  numeral: string;
  title: string;
  description: string;
}

const STEPS: readonly StepItem[] = [
  {
    numeral: "I",
    title: "Upload",
    description:
      "Upload a PDF up to 10\u00A0MB directly to private storage; only the paper ID is sent to the server.",
  },
  {
    numeral: "II",
    title: "Choose a depth",
    description:
      "Pick Skim, Understand, or Reproduce so the summary matches the level of detail you need.",
  },
  {
    numeral: "III",
    title: "Read with evidence",
    description:
      "Every claim from the paper carries a verbatim quote and page checked against the PDF text, with gaps listed in notReported.",
  },
];

type JsonTokenKind = "key" | "string" | "literal" | "punct";

interface JsonToken {
  kind: JsonTokenKind;
  text: string;
}

function tokenizeJsonLine(line: string): JsonToken[] {
  const tokens: JsonToken[] = [];
  let i = 0;

  while (i < line.length) {
    const ch = line[i];

    if (ch === '"') {
      let end = i + 1;
      while (end < line.length) {
        if (line[end] === "\\" && end + 1 < line.length) {
          end += 2;
        } else if (line[end] === '"') {
          end += 1;
          break;
        } else {
          end += 1;
        }
      }

      const rawString = line.slice(i, end);
      const after = line.slice(end).trimStart();
      const isKey = after.startsWith(":");

      tokens.push({
        kind: isKey ? "key" : "string",
        text: rawString,
      });
      i = end;
      continue;
    }

    if (/[0-9-]/.test(ch)) {
      const match = line.slice(i).match(/^-?\d+(?:\.\d+)?/);
      if (match) {
        tokens.push({ kind: "literal", text: match[0] });
        i += match[0].length;
        continue;
      }
    }

    const kwMatch = line.slice(i).match(/^(true|false|null)\b/);
    if (kwMatch) {
      tokens.push({ kind: "literal", text: kwMatch[0] });
      i += kwMatch[0].length;
      continue;
    }

    let end = i + 1;
    while (
      end < line.length &&
      line[end] !== '"' &&
      !/[0-9-]/.test(line[end]) &&
      !/^(true|false|null)\b/.test(line.slice(end))
    ) {
      end += 1;
    }
    tokens.push({ kind: "punct", text: line.slice(i, end) });
    i = end;
  }

  return tokens;
}

const TOKEN_CLASSES: Record<JsonTokenKind, string> = {
  key: "text-brass",
  string: "text-verdigris",
  literal: "text-ink",
  punct: "text-ink",
};

function buildSpecimenLines(): string[] {
  const tldr = SPECIMEN.summary.tldr;
  const methodAi = findSpecimenPoint("method-2");

  const excerpt = {
    title: SPECIMEN.summary.title,
    year: SPECIMEN.summary.year,
    tldr: {
      id: tldr.id,
      text: tldr.text,
      provenance: tldr.provenance,
      evidence: tldr.evidence,
    },
    ...(methodAi
      ? {
          methodExample: {
            id: methodAi.id,
            text: methodAi.text,
            provenance: methodAi.provenance,
            evidence: methodAi.evidence,
          },
        }
      : {}),
    notReported: SPECIMEN.summary.notReported,
    unverifiedCount: SPECIMEN.summary.unverifiedCount,
  };

  return JSON.stringify(excerpt, null, 2).split("\n");
}

export function HowItWorksSection() {
  const lines = buildSpecimenLines();

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="scroll-mt-8 border-b-[length:var(--rule-hairline)] border-rule bg-bg"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="max-w-[44rem]">
          <Eyebrow index="02 ·" label="How it works" />
          <h2
            id="how-it-works-heading"
            className="mt-5 font-display text-[clamp(2.25rem,1.6rem+2.4vw,3.25rem)] font-normal leading-[1.08] tracking-[-0.01em] text-ink"
          >
            Three steps.
            <br />
            One honest summary.
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          <ol className="divide-y divide-rule border-y-[length:var(--rule-hairline)] border-rule lg:col-span-5">
            {STEPS.map((step) => (
              <li
                key={step.numeral}
                className="flex items-baseline gap-6 py-7 first:pt-6 last:pb-6"
              >
                <span className="w-9 shrink-0 font-display text-[2rem] leading-none text-ink">
                  {step.numeral}
                </span>
                <div className="flex flex-col gap-2">
                  <h3 className="font-serif text-[1.375rem] font-semibold leading-[1.3] text-ink [font-optical-sizing:auto]">
                    {step.title}
                  </h3>
                  <p className="font-serif text-[1.0625rem] leading-[1.55] text-graphite [font-optical-sizing:auto]">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <figure
            style={READING_ROOM_PANEL_VARS}
            aria-label="Trimmed specimen summary JSON output"
            className="overflow-hidden rounded-[var(--radius-2)] border border-rule bg-surface text-ink lg:col-span-7"
          >
            <figcaption className="flex items-center justify-between gap-4 border-b-[length:var(--rule-hairline)] border-rule px-4 py-2.5 sm:px-5">
              <span className="t-mono text-ink">summary.json</span>
              <span className="t-mono text-[0.75rem] text-graphite">
                {SPECIMEN.depth} · {SPECIMEN.promptVersion}
              </span>
            </figcaption>

            <div
              tabIndex={0}
              role="region"
              aria-label="summary.json excerpt"
              className="overflow-x-auto px-4 py-4 focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-[-2px] sm:px-5 sm:py-5"
            >
              <pre className="m-0 font-mono text-[0.8125rem] leading-[1.55] [font-variant-numeric:tabular-nums_lining-nums]">
                <code>
                  {lines.map((line, index) => {
                    const tokens = tokenizeJsonLine(line);
                    return (
                      <div key={index} className="flex">
                        <span
                          aria-hidden="true"
                          className="w-8 shrink-0 select-none pr-4 text-right text-graphite"
                        >
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="whitespace-pre">
                          {tokens.map((tok, tIdx) => (
                            <span key={tIdx} className={TOKEN_CLASSES[tok.kind]}>
                              {tok.text}
                            </span>
                          ))}
                        </span>
                      </div>
                    );
                  })}
                </code>
              </pre>
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}

