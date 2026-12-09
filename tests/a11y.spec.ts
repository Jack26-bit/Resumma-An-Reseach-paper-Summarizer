import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { after, before, describe, it } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { chromium, type Browser } from "playwright";

const ROUTES = ["/", "/login", "/library", "/new", "/styleguide"] as const;
const THEMES = ["light", "dark"] as const;
const PORT = Number(process.env.A11Y_PORT ?? "3102");
const BASE_URL = process.env.A11Y_BASE_URL ?? `http://localhost:${PORT}`;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForServer(url: string, timeoutMs = 60_000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status < 500) return;
    } catch {
      // Server not ready yet.
    }
    await sleep(400);
  }
  throw new Error(`Timed out waiting for Next.js dev server at ${url}`);
}

async function launchBrowser(): Promise<Browser> {
  try {
    return await chromium.launch({ headless: true });
  } catch {
    try {
      return await chromium.launch({ channel: "chrome", headless: true });
    } catch {
      return await chromium.launch({ channel: "msedge", headless: true });
    }
  }
}

function killProcessTree(proc: ChildProcess | undefined): void {
  if (!proc?.pid) return;
  if (process.platform === "win32") {
    spawn("taskkill", ["/pid", String(proc.pid), "/T", "/F"], {
      stdio: "ignore",
    });
  } else {
    proc.kill("SIGTERM");
  }
}

describe("Resumma accessibility pass (axe-core)", () => {
  let devProc: ChildProcess | undefined;
  let browser: Browser | undefined;

  before(async () => {
    if (!process.env.A11Y_BASE_URL) {
      devProc =
        process.platform === "win32"
          ? spawn(
              "cmd.exe",
              ["/c", "npx", "next", "dev", "--port", String(PORT)],
              { cwd: process.cwd(), stdio: ["ignore", "pipe", "pipe"] },
            )
          : spawn("npx", ["next", "dev", "--port", String(PORT)], {
              cwd: process.cwd(),
              stdio: ["ignore", "pipe", "pipe"],
            });
      await waitForServer(`${BASE_URL}/styleguide`);
    }
    browser = await launchBrowser();
  });

  after(async () => {
    await browser?.close();
    killProcessTree(devProc);
  });

  for (const route of ROUTES) {
    for (const theme of THEMES) {
      it(`${route} (${theme}) has no serious or critical axe violations`, async () => {
        assert.ok(browser, "Browser failed to launch");
        const context = await browser.newContext({
          viewport: { width: 1440, height: 900 },
        });

        try {
          await context.addInitScript((t) => {
            try {
              window.localStorage.setItem("resumma-theme", t);
            } catch {
              // Ignore storage restrictions.
            }
            document.documentElement.setAttribute("data-theme", t);
          }, theme);

          const page = await context.newPage();
          const response = await page.goto(`${BASE_URL}${route}`, {
            waitUntil: "networkidle",
          });
          const status = response?.status() ?? 0;

          assert.ok(
            status > 0 && status < 500,
            `Unexpected HTTP ${status} on ${route}`,
          );
          if (process.env.A11Y_STRICT_ROUTES === "1") {
            assert.equal(status, 200, `Expected HTTP 200 on ${route}, got ${status}`);
          }

          await page.evaluate(
            (t) => document.documentElement.setAttribute("data-theme", t),
            theme,
          );
          await page.evaluate(() => document.fonts.ready);

          const results = await new AxeBuilder({ page }).analyze();
          const seriousOrCritical = results.violations.filter(
            (v) => v.impact === "serious" || v.impact === "critical",
          );

          console.log(
            `[a11y] ${route} (${theme}) -> HTTP ${status}, total violations=${results.violations.length}, serious/critical=${seriousOrCritical.length}`,
          );
          for (const v of results.violations) {
            console.log(
              `  - ${v.impact} [${v.id}]: ${v.help} (${v.nodes.length} nodes) -> ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
            );
          }

          if (seriousOrCritical.length > 0) {
            const summary = seriousOrCritical
              .map(
                (v) =>
                  `${v.impact?.toUpperCase()} [${v.id}]: ${v.help} (${v.nodes.length} nodes)\n  Targets: ${v.nodes
                    .map((n) => n.target.join(" "))
                    .join("; ")}`,
              )
              .join("\n");
            assert.fail(
              `Serious/critical axe violations on ${route} (${theme}):\n${summary}`,
            );
          }
        } finally {
          await context.close();
        }
      });
    }
  }
});
