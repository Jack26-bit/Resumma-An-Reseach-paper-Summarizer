"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import type { ReactNode } from "react";
import { DialogHeader, DialogOverlay } from "./dialogShared";

export const BottomSheet = DialogPrimitive.Root;
export const BottomSheetTrigger = DialogPrimitive.Trigger;
export const BottomSheetClose = DialogPrimitive.Close;

export interface BottomSheetContentProps {
  title: ReactNode;
  description?: ReactNode;
  closeLabel?: string;
  children: ReactNode;
  className?: string;
}

/**
 * Mobile bottom sheet for sidenotes and compact controls on narrow viewports.
 */
export function BottomSheetContent({
  title,
  description,
  closeLabel = "Close",
  children,
  className = "",
}: BottomSheetContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogOverlay />
      <DialogPrimitive.Content
        {...(description ? {} : { "aria-describedby": undefined })}
        className={`folio-sheet fixed inset-x-0 bottom-0 z-50 flex max-h-[85dvh] flex-col rounded-t-[var(--radius-4)] border-t-[length:var(--rule-hairline)] border-rule bg-surface text-ink focus:outline-none ${className}`}
      >
        <DialogHeader
          title={title}
          description={description}
          closeLabel={closeLabel}
        />
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
