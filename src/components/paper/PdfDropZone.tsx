"use client";

import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { Button, Note } from "@/components/ui";
import { MAX_PDF_BYTES } from "@/lib/data/papers";
import { formatPdfSize } from "./format";

export interface PdfDropZoneProps {
  file: File | null;
  disabled?: boolean;
  onFileSelect: (file: File) => void;
}

interface ValidationError {
  title: string;
  message: string;
}

function isPdfFile(candidate: File): boolean {
  if (candidate.type === "application/pdf") {
    return true;
  }
  return (
    candidate.type === "" && candidate.name.toLowerCase().endsWith(".pdf")
  );
}

function validatePdfFile(candidate: File): ValidationError | null {
  if (!isPdfFile(candidate)) {
    return {
      title: "Not a PDF",
      message:
        "Only PDF files can be summarized. Choose a file ending in .pdf.",
    };
  }

  if (candidate.size <= 0) {
    return {
      title: "Empty file",
      message:
        "This file is 0\u00A0B and contains no pages. Choose a valid PDF.",
    };
  }

  if (candidate.size > MAX_PDF_BYTES) {
    return {
      title: "File exceeds 10\u00A0MB",
      message: `This file is ${formatPdfSize(candidate.size)}. Folio accepts PDFs up to 10\u00A0MB—compress the file or remove appendices and try again.`,
    };
  }

  return null;
}

/**
 * Keyboard-accessible PDF drop zone and file chooser with client-side type and size validation.
 */
export function PdfDropZone({
  file,
  disabled = false,
  onFileSelect,
}: PdfDropZoneProps) {
  const inputId = useId();
  const disclosureId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] =
    useState<ValidationError | null>(null);

  function openPicker() {
    if (disabled) return;
    inputRef.current?.click();
  }

  function handleIncomingFile(candidate: File | undefined) {
    if (!candidate || disabled) return;

    const error = validatePdfFile(candidate);
    if (error) {
      setValidationError(error);
      return;
    }

    setValidationError(null);
    onFileSelect(candidate);
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    handleIncomingFile(selected);
    event.target.value = "";
  }

  function handleDragOver(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    if (disabled) return;
    event.dataTransfer.dropEffect = "copy";
    if (!isDragging) {
      setIsDragging(true);
    }
  }

  function handleDragLeave(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsDragging(false);
    }
  }

  function handleDrop(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const dropped = event.dataTransfer.files?.[0];
    handleIncomingFile(dropped);
  }

  const dropSurfaceClass = isDragging
    ? "border-brass bg-raised"
    : "border-rule bg-surface hover:border-graphite";

  return (
    <div className="flex flex-col gap-4">
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="application/pdf,.pdf"
        tabIndex={-1}
        aria-hidden="true"
        disabled={disabled}
        onChange={handleInputChange}
        className="sr-only"
      />

      {file ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`flex flex-col gap-4 rounded-[var(--radius-2)] border border-dashed px-6 py-10 transition-colors duration-[var(--duration-fast)] ease-[var(--ease-in)] sm:flex-row sm:items-center sm:justify-between ${dropSurfaceClass}`}
        >
          <div className="flex min-w-0 flex-col gap-1.5">
            <span className="t-label text-graphite">Selected manuscript</span>
            <p className="t-mono break-all text-[0.9375rem] font-medium text-ink">
              {file.name}
            </p>
            <p className="t-mono text-graphite">{formatPdfSize(file.size)}</p>
          </div>

          <div className="shrink-0">
            <Button
              variant="quiet"
              size="sm"
              disabled={disabled}
              onClick={openPicker}
              aria-label={`Change PDF file (currently ${file.name})`}
            >
              Change
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled}
          aria-describedby={disclosureId}
          onClick={openPicker}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`flex min-h-[210px] w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-[var(--radius-2)] border border-dashed px-6 py-12 text-center transition-colors duration-[var(--duration-fast)] ease-[var(--ease-in)] focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${dropSurfaceClass}`}
        >
          <span className="font-serif text-[1.25rem] leading-[1.4] text-ink">
            Drop a PDF here, or choose a file
          </span>
          <span className="t-mono text-graphite">PDF · up to 10{"\u00A0"}MB</span>
        </button>
      )}

      {validationError ? (
        <Note variant="error" title={validationError.title}>
          {validationError.message}
        </Note>
      ) : null}

      <p id={disclosureId} className="t-ui text-[0.875rem] text-graphite">
        Papers are sent to Google&apos;s Gemini API to be summarized. Don&apos;t
        upload confidential or unpublished work.
      </p>
    </div>
  );
}
