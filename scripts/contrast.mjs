import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const tokensPath = resolve(process.cwd(), "src/styles/tokens.css");
const css = readFileSync(tokensPath, "utf8");

function parseBlock(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = css.match(new RegExp(`${escaped}\\s*\\{([\\s\\S]*?)\\n\\}`));
  if (!match) {
    throw new Error(`Could not find selector block: ${selector}`);
  }
  const tokens = {};
  for (const line of match[1].split("\n")) {
    const m = line.match(/--([a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;/);
    if (m) {
      tokens[m[1]] = m[2].toUpperCase();
    }
  }
  return tokens;
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255,
  ];
}

function linearize(c) {
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map(linearize);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg, bg) {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const themes = [
  { name: "Vellum (light)", tokens: parseBlock(":root") },
  { name: 'Reading Room (dark)', tokens: parseBlock('[data-theme="dark"]') },
];

const bodyPairs = [
  ["ink", "bg"],
  ["ink", "surface"],
  ["ink", "raised"],
  ["graphite", "bg"],
  ["graphite", "surface"],
  ["graphite", "raised"],
  ["oxblood", "bg"],
  ["oxblood", "surface"],
  ["oxblood", "raised"],
  ["verdigris", "bg"],
  ["verdigris", "surface"],
  ["verdigris", "raised"],
  ["bg", "oxblood"],
];

const uiPairs = [
  ["brass", "bg"],
  ["brass", "surface"],
  ["brass", "raised"],
];

let failed = false;

for (const theme of themes) {
  console.log(`\n=== ${theme.name} ===`);
  for (const [fgName, bgName] of bodyPairs) {
    const fg = theme.tokens[fgName];
    const bg = theme.tokens[bgName];
    const ratio = contrastRatio(fg, bg);
    const pass = ratio >= 4.5;
    if (!pass) failed = true;
    console.log(
      `  [BODY >= 4.5] ${fgName.padEnd(9)} (${fg}) on ${bgName.padEnd(7)} (${bg}) : ${ratio.toFixed(2)}:1 ${pass ? "PASS" : "FAIL"}`
    );
  }
  for (const [fgName, bgName] of uiPairs) {
    const fg = theme.tokens[fgName];
    const bg = theme.tokens[bgName];
    const ratio = contrastRatio(fg, bg);
    const pass = ratio >= 3.0;
    console.log(
      `  [UI   >= 3.0] ${fgName.padEnd(9)} (${fg}) on ${bgName.padEnd(7)} (${bg}) : ${ratio.toFixed(2)}:1 ${pass ? "PASS" : "WARN (<3.0)"}`
    );
  }
}

if (failed) {
  console.error("\nOne or more body text/background pairs failed WCAG AA (4.5:1).");
  process.exit(1);
}

console.log("\nAll body text/background pairs pass WCAG AA (>= 4.5:1).");
