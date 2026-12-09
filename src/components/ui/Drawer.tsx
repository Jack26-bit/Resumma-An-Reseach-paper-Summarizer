"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import type { ReactNode } from "react";
import { DialogHeader, DialogOverlay } from "./dialogShared";

export const Drawer = DialogPrimitive.Root;
export const DrawerTrigger = DialogPrimitive.Trigger;
export const DrawerClose = DialogPrimitive.Close;

export interface DrawerContentProps {
  title: ReactNode;
  description?: ReactNode;
  closeLabel?: string;
  children: ReactNode;
  className?: string;
}

/**
 * Right-hand 480px reading drawer sliding in over 260ms with a 30% ink overlay.
 */
export function DrawerContent({
  title,
  description,
  closeLabel = "Close",
  children,
  className = "",
}: DrawerContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogOverlay />
      <DialogPrimitive.Content
        {...(description ? {} : { "aria-describedby": undefined })}
        className={`folio-drawer fixed inset-y-0 right-0 z-50 flex w-full max-w-[480px] flex-col border-l-[length:var(--rule-hairline)] border-rule bg-surface text-ink focus:outline-none ${className}`}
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
