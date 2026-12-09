"use client";

import { useState } from "react";
import { Eyebrow, Rule } from "@/components/ui";
import { PdfDropZone } from "./PdfDropZone";

/**
 * Client shell for `/new` (New summary).
 * Step 2 implements the PDF drop zone and validation; Steps 3 and 4 add the depth picker and submission pipeline.
 */
export function NewSummaryClient() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  return (
    <section className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-3">
        <Eyebrow index="§" label="NEW SUMMARY" />
        <h1 className="font-display text-[clamp(2.5rem,2.1rem+1.6vw,3.5rem)] leading-[1.06] tracking-[-0.01em] text-ink">
          Bring a paper.
        </h1>
      </header>

      <Rule className="my-8" />

      <div className="max-w-[760px]">
        <PdfDropZone file={selectedFile} onFileSelect={setSelectedFile} />
      </div>
    </section>
  );
}
