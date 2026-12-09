const LIGATURE_MAP: Record<string, string> = {
  "\uFB00": "ff",
  "\uFB01": "fi",
  "\uFB02": "fl",
  "\uFB03": "ffi",
  "\uFB04": "ffl",
};

/**
 * Normalizes quote text identically to `src/lib/ai/verify.ts` for client-side highlighting.
 */
export function normalizeForQuoteMatch(input: string): string {
  return input
    .toLowerCase()
    .replace(/[\uFB00-\uFB04]/g, (ch) => LIGATURE_MAP[ch] ?? ch)
    .replace(/\u00AD/g, "")
    .replace(/([a-z0-9])-\s*[\r\n]+\s*([a-z0-9])/g, "$1$2")
    .replace(/[\u2018\u2019\u201A\u201B\u2032\u2035]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F\u2033\u2036]/g, '"')
    .replace(/[\u2010\u2011\u2012\u2013\u2014\u2015\u2212]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

function mapSimpleChar(ch: string): string {
  const lower = ch.toLowerCase();
  if (LIGATURE_MAP[lower]) return LIGATURE_MAP[lower];
  if (/[\u2018\u2019\u201A\u201B\u2032\u2035]/.test(lower)) return "'";
  if (/[\u201C\u201D\u201E\u201F\u2033\u2036]/.test(lower)) return '"';
  if (/[\u2010\u2011\u2012\u2013\u2014\u2015\u2212]/.test(lower)) return "-";
  return lower;
}

export interface QuoteMatchRange {
  start: number;
  end: number;
}

/**
 * Finds the original character `[start, end)` range of `quote` inside `pageText`
 * using the same normalization rules as `verifyEvidence`, returning `null` if not found.
 */
export function findQuoteRangeInPageText(
  pageText: string,
  quote: string,
): QuoteMatchRange | null {
  const normQuote = normalizeForQuoteMatch(quote);
  if (!normQuote || !pageText) return null;

  const normChars: string[] = [];
  const origStarts: number[] = [];
  const origEnds: number[] = [];

  let i = 0;
  let lastWasSpace = true; // trims leading whitespace

  while (i < pageText.length) {
    const ch = pageText[i];

    // Skip soft hyphens
    if (ch === "\u00AD") {
      i += 1;
      continue;
    }

    // Join hyphenated line breaks: ([a-z0-9])-\s*[\r\n]+\s*([a-z0-9])
    if (
      ch === "-" &&
      i > 0 &&
      /[a-z0-9]/i.test(pageText[i - 1])
    ) {
      let j = i + 1;
      let sawNewline = false;
      while (j < pageText.length && /\s/.test(pageText[j])) {
        if (pageText[j] === "\r" || pageText[j] === "\n") {
          sawNewline = true;
        }
        j += 1;
      }
      if (sawNewline && j < pageText.length && /[a-z0-9]/i.test(pageText[j])) {
        i = j;
        continue;
      }
    }

    // Collapse whitespace runs to a single space
    if (/\s/.test(ch)) {
      if (!lastWasSpace) {
        normChars.push(" ");
        origStarts.push(i);
        origEnds.push(i + 1);
        lastWasSpace = true;
      }
      i += 1;
      continue;
    }

    const mapped = mapSimpleChar(ch);
    for (const mCh of mapped) {
      normChars.push(mCh);
      origStarts.push(i);
      origEnds.push(i + 1);
    }
    lastWasSpace = false;
    i += 1;
  }

  // Trim trailing space
  while (normChars.length > 0 && normChars[normChars.length - 1] === " ") {
    normChars.pop();
    origStarts.pop();
    origEnds.pop();
  }

  const normText = normChars.join("");
  const matchIdx = normText.indexOf(normQuote);
  if (matchIdx === -1) return null;

  const start = origStarts[matchIdx];
  const end = origEnds[matchIdx + normQuote.length - 1];
  if (start === undefined || end === undefined || end <= start) {
    return null;
  }

  return { start, end };
}
