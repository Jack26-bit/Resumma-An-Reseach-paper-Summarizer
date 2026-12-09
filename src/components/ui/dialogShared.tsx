"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

export function DialogOverlay({
  className = "",
  ...props
}: ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      className={`folio-overlay fixed inset-0 z-40 bg-ink/30 ${className}`}
      {...props}
    />
  );
}

export interface DialogHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  closeLabel?: string;
}

export function DialogHeader({
  title,
  description,
  closeLabel = "Close",
}: DialogHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-4 border-b-[length:var(--rule-hairline)] border-rule px-6 py-4">
      <div className="flex flex-col gap-1">
        <DialogPrimitive.Title className="t-heading text-ink">
          {title}
        </DialogPrimitive.Title>
        {description ? (
          <DialogPrimitive.Description className="t-ui text-[0.875rem] text-graphite">
            {description}
          </DialogPrimitive.Description>
        ) : null}
      </div>
      <DialogPrimitive.Close
        aria-label={closeLabel}
        className="t-label shrink-0 cursor-pointer rounded-[var(--radius-2)] px-2 py-1 text-graphite transition-colors duration-[var(--duration-fast)] ease-[var(--ease-in)] hover:text-oxblood focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-2"
      >
        {closeLabel}
      </DialogPrimitive.Close>
    </div>
  );
}
