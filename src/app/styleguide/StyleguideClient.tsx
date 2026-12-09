"use client";

import { useState } from "react";
import { ThemeToggle } from "@/components/layout";
import {
  AiText,
  BottomSheet,
  BottomSheetContent,
  BottomSheetTrigger,
  Button,
  Checkbox,
  Drawer,
  DrawerContent,
  DrawerTrigger,
  EmptyState,
  Eyebrow,
  Input,
  Note,
  ProgressLine,
  ProvenanceLegend,
  ProvenanceMark,
  RefNumeral,
  Rule,
  Select,
  Sidenote,
  Skeleton,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Toast,
  ToastProvider,
  ToastViewport,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  Textarea,
} from "@/components/ui";

interface SwatchSpec {
  token: string;
  vellum: string;
  readingRoom: string;
  role: string;
}

const SWATCHES: SwatchSpec[] = [
  {
    token: "--bg",
    vellum: "#F3EEE4",
    readingRoom: "#12110E",
    role: "Page background with paper grain",
  },
  {
    token: "--surface",
    vellum: "#FAF7F0",
    readingRoom: "#1B1914",
    role: "Cards, drawers, form controls",
  },
  {
    token: "--raised",
    vellum: "#FFFDF8",
    readingRoom: "#24211B",
    role: "Elevated surface & active toggle",
  },
  {
    token: "--ink",
    vellum: "#17150F",
    readingRoom: "#ECE6D8",
    role: "Primary body & display text",
  },
  {
    token: "--graphite",
    vellum: "#4A463E",
    readingRoom: "#A9A193",
    role: "Secondary metadata & labels",
  },
  {
    token: "--rule",
    vellum: "#D9D0BF",
    readingRoom: "#34302A",
    role: "1px hairline dividers & borders",
  },
  {
    token: "--oxblood",
    vellum: "#6B1F24",
    readingRoom: "#CB7079",
    role: "Links, focus rings, primary actions, AI mark",
  },
  {
    token: "--brass",
    vellum: "#9C7A3C",
    readingRoom: "#C2A05E",
    role: "Ornaments, active borders, progress rule",
  },
  {
    token: "--verdigris",
    vellum: "#2F5D57",
    readingRoom: "#6FA79E",
    role: "From-the-paper provenance mark",
  },
];

function linearize(channel: number): number {
  return channel <= 0.04045
    ? channel / 12.92
    : ((channel + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const clean = hex.replace("#", "");
  const r = linearize(parseInt(clean.slice(0, 2), 16) / 255);
  const g = linearize(parseInt(clean.slice(2, 4), 16) / 255);
  const b = linearize(parseInt(clean.slice(4, 6), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg: string, bg: string): string {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  return `${ratio.toFixed(2)}:1`;
}

const STAGES = [
  "Uploading PDF",
  "Extracting text",
  "Summarizing",
  "Verifying quotes",
];

export function StyleguideClient() {
  const [activeNote, setActiveNote] = useState<number | null>(null);
  const [stageIndex, setStageIndex] = useState(2);
  const [toastOpen, setToastOpen] = useState(false);
  const [checked, setChecked] = useState(true);
  const [undoMessage, setUndoMessage] = useState<string | null>(null);

  return (
    <TooltipProvider>
      <ToastProvider swipeDirection="left">
        <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b-[length:var(--rule-hairline)] border-rule pb-8 md:flex-row md:items-end">
            <div className="flex flex-col gap-3">
              <Eyebrow index="00" label="Design System Specimen" />
              <h1 className="t-display text-ink">
                Typeset for
                <br />
                close reading.
              </h1>
              <p className="t-reading text-graphite">
                Reference sheet for tokens, type scale, editorial rules,
                provenance marks, and interactive primitives across Vellum and
                Reading Room.
              </p>
            </div>
            <div className="flex flex-col items-start gap-2 md:items-end">
              <span className="t-label text-graphite">Active theme</span>
              <ThemeToggle />
            </div>
          </div>

          {/* 01 Colour Tokens */}
          <section className="flex flex-col gap-6 border-b-[length:var(--rule-hairline)] border-rule py-10">
            <Eyebrow index="01" label="Colour Tokens & Contrast" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SWATCHES.map((swatch) => (
                <div
                  key={swatch.token}
                  className="flex flex-col gap-3 rounded-[var(--radius-2)] border border-rule bg-surface p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="t-mono font-medium text-ink">
                      {swatch.token}
                    </span>
                    <span className="t-label text-graphite">
                      Vellum / Dark
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex flex-col gap-1">
                      <div
                        className="h-10 w-full rounded-[var(--radius-2)] border border-rule"
                        style={{ backgroundColor: swatch.vellum }}
                      />
                      <span className="t-mono text-ink">{swatch.vellum}</span>
                      <span className="t-mono text-[0.75rem] text-graphite">
                        vs bg {contrastRatio(swatch.vellum, "#F3EEE4")}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <div
                        className="h-10 w-full rounded-[var(--radius-2)] border border-rule"
                        style={{ backgroundColor: swatch.readingRoom }}
                      />
                      <span className="t-mono text-ink">
                        {swatch.readingRoom}
                      </span>
                      <span className="t-mono text-[0.75rem] text-graphite">
                        vs bg {contrastRatio(swatch.readingRoom, "#12110E")}
                      </span>
                    </div>
                  </div>

                  <p className="t-ui text-[0.875rem] text-graphite">
                    {swatch.role}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 02 Type Scale */}
          <section className="flex flex-col gap-6 border-b-[length:var(--rule-hairline)] border-rule py-10">
            <Eyebrow index="02" label="Typography Scale" />
            <div className="flex flex-col divide-y divide-rule border-y border-rule">
              <div className="grid grid-cols-1 gap-4 py-5 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <p className="t-mono text-graphite">.t-display</p>
                  <p className="t-ui text-[0.8125rem] text-graphite">
                    Libre Caslon Display · clamp 40–88px · −0.01em
                  </p>
                </div>
                <div className="lg:col-span-8">
                  <p className="t-display text-ink">
                    Attention Is All You Need
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 py-5 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <p className="t-mono text-graphite">.t-title</p>
                  <p className="t-ui text-[0.8125rem] text-graphite">
                    Source Serif 4 · clamp 26–36px · weight 600
                  </p>
                </div>
                <div className="lg:col-span-8">
                  <p className="t-title text-ink">
                    Empirical Scaling Laws for Neural Language Models
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 py-5 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <p className="t-mono text-graphite">.t-heading</p>
                  <p className="t-ui text-[0.8125rem] text-graphite">
                    Source Serif 4 · 20–24px · weight 600
                  </p>
                </div>
                <div className="lg:col-span-8">
                  <p className="t-heading text-ink">
                    Experimental Setup &amp; Evaluation Protocol
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 py-5 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <p className="t-mono text-graphite">.t-reading</p>
                  <p className="t-ui text-[0.8125rem] text-graphite">
                    Source Serif 4 · 18–19px · line-height 1.55 · max 68ch
                  </p>
                </div>
                <div className="lg:col-span-8">
                  <p className="t-reading text-ink">
                    The authors replace recurrence entirely with self-attention
                    layers, achieving 28.4 BLEU on WMT&nbsp;2014 English-to-German
                    translation after 3.5&nbsp;days on eight P100 GPUs.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 py-5 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <p className="t-mono text-graphite">.t-ui</p>
                  <p className="t-ui text-[0.8125rem] text-graphite">
                    IBM Plex Sans · 15px · line-height 1.5
                  </p>
                </div>
                <div className="lg:col-span-8">
                  <p className="t-ui text-ink">
                    Interface copy, form inputs, navigation, and metadata tables.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 py-5 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <p className="t-mono text-graphite">.t-label</p>
                  <p className="t-ui text-[0.8125rem] text-graphite">
                    IBM Plex Sans · all-small-caps · tracking 0.04em
                  </p>
                </div>
                <div className="lg:col-span-8">
                  <p className="t-label text-ink">
                    Section 03 — Methodology &amp; Ablations
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 py-5 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <p className="t-mono text-graphite">.t-mono / .t-numeral</p>
                  <p className="t-ui text-[0.8125rem] text-graphite">
                    IBM Plex Mono · tabular-nums lining-nums
                  </p>
                </div>
                <div className="lg:col-span-8 flex flex-col gap-3">
                  <p className="t-mono text-ink">
                    CALL NO. QA76.87 · PP. 1–15 · 2.41 MB · 14:09:32
                  </p>
                  <p className="t-reading text-ink">
                    Inline reference numeral specimen
                    <RefNumeral index={3} page={4} />
                    .
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 03 Buttons & Controls */}
          <section className="flex flex-col gap-8 border-b-[length:var(--rule-hairline)] border-rule py-10">
            <Eyebrow index="03" label="Buttons & Form Controls" />

            <div className="flex flex-col gap-4">
              <h2 className="t-label text-graphite">Buttons</h2>
              <div className="flex flex-wrap items-center gap-4">
                <Button variant="primary" size="md" arrow>
                  Summarize paper
                </Button>
                <Button variant="primary" size="md" loading>
                  Summarize paper
                </Button>
                <Button variant="primary" size="sm">
                  Compact primary
                </Button>
                <Button variant="secondary" size="md" arrow>
                  Browse library
                </Button>
                <Button variant="secondary" size="sm" disabled>
                  Disabled
                </Button>
                <Button variant="quiet" size="md" arrow>
                  See in paper
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Input
                label="Paper title"
                placeholder="e.g. Retrieval-Augmented Generation"
                hint="Copied from the PDF metadata or editable."
              />
              <Input
                label="DOI or call number"
                defaultValue="10.48550/invalid"
                error="Could not verify identifier format."
              />
              <Select
                label="Reading depth"
                defaultValue="understand"
                hint="Controls claim granularity and explanation length."
              >
                <option value="skim">Skim — key findings only</option>
                <option value="understand">
                  Understand — claims and plain-language notes
                </option>
                <option value="reproduce">
                  Reproduce — hyperparameters and data splits
                </option>
              </Select>
              <Textarea
                label="Follow-up question"
                placeholder="Ask a question answered strictly from this paper…"
                rows={3}
              />
            </div>

            <Checkbox
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
              label="Show unverified quotes with an explicit warning margin note"
              hint="Per brief rule 1, unverified points are never hidden."
            />
          </section>

          {/* 04 Rules, Notes, Skeleton, EmptyState */}
          <section className="flex flex-col gap-8 border-b-[length:var(--rule-hairline)] border-rule py-10">
            <Eyebrow index="04" label="Rules, Notes, Skeleton & Empty State" />

            <div className="flex flex-col gap-4">
              <span className="t-label text-graphite">Hairline rule</span>
              <Rule variant="hairline" />
              <span className="t-label text-graphite">Heavy rule</span>
              <Rule variant="heavy" />
              <span className="t-label text-graphite">Ornamental divider</span>
              <Rule variant="ornament" />
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <Note variant="info" title="Archival scope">
                Answers are grounded exclusively in the extracted text of the
                uploaded PDF.
              </Note>
              <Note variant="warning" title="Unverified quote">
                This sentence could not be matched verbatim on page 4 due to a
                two-column line break.
              </Note>
              <Note variant="error" title="No extractable text">
                This PDF appears to be a scanned image without an embedded text
                layer.
              </Note>
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              <div className="flex flex-col gap-3 rounded-[var(--radius-2)] border border-rule bg-surface p-5">
                <span className="t-label text-graphite">Skeleton</span>
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </div>

              <div className="rounded-[var(--radius-2)] border border-rule bg-surface">
                <EmptyState
                  message="No papers are filed in this reading room yet."
                  action={
                    <Button variant="secondary" arrow>
                      Upload your first paper
                    </Button>
                  }
                />
              </div>
            </div>
          </section>

          {/* 05 Evidence & Progress */}
          <section className="flex flex-col gap-8 border-b-[length:var(--rule-hairline)] border-rule py-10">
            <Eyebrow index="05" label="Evidence & Progress Components" />

            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-6">
                <ProvenanceMark variant="paper" />
                <ProvenanceMark variant="ai" />
              </div>
              <ProvenanceLegend />
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="flex flex-col gap-4 lg:col-span-7">
                <div className="flex flex-col gap-1.5">
                  <ProvenanceMark variant="paper" />
                  <p className="t-reading text-ink">
                    The model achieves 28.4 BLEU on the WMT 2014 English-to-German
                    test set, outperforming prior ensembles by over two points
                    <RefNumeral
                      index={1}
                      page={8}
                      active={activeNote === 1}
                      onMouseEnter={() => setActiveNote(1)}
                      onMouseLeave={() => setActiveNote(null)}
                      onFocus={() => setActiveNote(1)}
                      onBlur={() => setActiveNote(null)}
                    />
                    .
                  </p>
                </div>

                <div className="flex flex-col gap-1.5">
                  <ProvenanceMark variant="ai" />
                  <p className="t-reading text-ink">
                    <AiText>
                      In practical terms, removing recurrence lets the encoder
                      process all tokens in parallel rather than waiting for
                      earlier time steps.
                    </AiText>
                  </p>
                </div>

                <div className="flex flex-col gap-1.5">
                  <ProvenanceMark variant="paper" />
                  <p className="t-reading text-ink">
                    Dropout of 0.1 was applied to the output of each sub-layer
                    before residual addition
                    <RefNumeral
                      index={2}
                      page={7}
                      active={activeNote === 2}
                      onMouseEnter={() => setActiveNote(2)}
                      onMouseLeave={() => setActiveNote(null)}
                      onFocus={() => setActiveNote(2)}
                      onBlur={() => setActiveNote(null)}
                    />
                    .
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-6 lg:col-span-5">
                <Sidenote
                  index={1}
                  section="Results"
                  page={8}
                  verified={true}
                  active={activeNote === 1}
                  onMouseEnter={() => setActiveNote(1)}
                  onMouseLeave={() => setActiveNote(null)}
                  quote="On the WMT 2014 English-to-German translation task, the big transformer model outperforms the best previously reported models by more than 2.0 BLEU."
                  onSeeInPaper={() => {}}
                />
                <Sidenote
                  index={2}
                  section="Method"
                  page={7}
                  verified={false}
                  active={activeNote === 2}
                  onMouseEnter={() => setActiveNote(2)}
                  onMouseLeave={() => setActiveNote(null)}
                  quote="We apply dropout to the output of each sub-layer, before it is added to the sub-layer input and normalized."
                  onSeeInPaper={() => {}}
                />
              </div>
            </div>

            <div className="flex flex-col gap-4 rounded-[var(--radius-2)] border border-rule bg-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <span className="t-label text-graphite">ProgressLine</span>
                <div className="flex flex-wrap gap-2">
                  {STAGES.map((stage, i) => (
                    <Button
                      key={stage}
                      variant={stageIndex === i ? "primary" : "secondary"}
                      size="sm"
                      onClick={() => setStageIndex(i)}
                    >
                      Stage {i + 1}
                    </Button>
                  ))}
                </div>
              </div>
              <ProgressLine stages={STAGES} current={stageIndex} />
            </div>
          </section>

          {/* 06 Radix Primitives */}
          <section className="flex flex-col gap-8 py-10">
            <Eyebrow index="06" label="Radix Primitives" />

            <Tabs defaultValue="skim">
              <TabsList aria-label="Reading depth comparison">
                <TabsTrigger value="skim">Skim</TabsTrigger>
                <TabsTrigger value="understand">Understand</TabsTrigger>
                <TabsTrigger value="reproduce">Reproduce</TabsTrigger>
              </TabsList>
              <TabsContent value="skim">
                <p className="t-reading text-ink">
                  A concise executive summary highlighting the core thesis, main
                  experimental result, and primary limitation.
                </p>
              </TabsContent>
              <TabsContent value="understand">
                <p className="t-reading text-ink">
                  Structured claims paired with plain-language AI explanations
                  and a glossary of domain terms.
                </p>
              </TabsContent>
              <TabsContent value="reproduce">
                <p className="t-reading text-ink">
                  Detailed hyperparameters, dataset splits, baselines, and items
                  marked as not reported in the text.
                </p>
              </TabsContent>
            </Tabs>

            <div className="flex flex-wrap items-center gap-4">
              <Drawer>
                <DrawerTrigger asChild>
                  <Button variant="secondary" arrow>
                    Open source drawer
                  </Button>
                </DrawerTrigger>
                <DrawerContent
                  title="Page 8 — Results"
                  description="Extracted page text set for close inspection."
                >
                  <p className="t-reading text-ink">
                    On the WMT 2014 English-to-German translation task, the big
                    transformer model establishes a new single-model
                    state-of-the-art BLEU score of 28.4, outperforming even all
                    previously reported ensembles by more than 2.0 BLEU.
                  </p>
                </DrawerContent>
              </Drawer>

              <BottomSheet>
                <BottomSheetTrigger asChild>
                  <Button variant="secondary" arrow>
                    Open mobile sheet
                  </Button>
                </BottomSheetTrigger>
                <BottomSheetContent
                  title="Evidence 1"
                  description="Page 8 · Results"
                >
                  <Sidenote
                    index={1}
                    section="Results"
                    page={8}
                    verified={true}
                    quote="On the WMT 2014 English-to-German translation task, the big transformer model outperforms the best previously reported models by more than 2.0 BLEU."
                  />
                </BottomSheetContent>
              </BottomSheet>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="quiet">Hover for tooltip</Button>
                </TooltipTrigger>
                <TooltipContent>
                  Every quote is verified against the extracted PDF text.
                </TooltipContent>
              </Tooltip>

              <Button
                variant="secondary"
                onClick={() => {
                  setUndoMessage(null);
                  setToastOpen(true);
                }}
              >
                Show toast with Undo
              </Button>
            </div>

            {undoMessage ? (
              <p className="t-mono text-verdigris">{undoMessage}</p>
            ) : null}
          </section>
        </div>

        <Toast
          open={toastOpen}
          onOpenChange={setToastOpen}
          title="Paper archived from catalogue"
          description="Attention Is All You Need (2017)"
          actionLabel="Undo"
          onAction={() => setUndoMessage("Archive undone.")}
        />
        <ToastViewport />
      </ToastProvider>
    </TooltipProvider>
  );
}
