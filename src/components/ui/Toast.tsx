"use client";

import * as ToastPrimitive from "@radix-ui/react-toast";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

export const ToastProvider = ToastPrimitive.Provider;

export function ToastViewport({
  className = "",
  ...props
}: ComponentPropsWithoutRef<typeof ToastPrimitive.Viewport>) {
  return (
    <ToastPrimitive.Viewport
      className={`fixed bottom-4 left-4 z-50 flex w-[calc(100vw-2rem)] max-w-[380px] flex-col gap-2 outline-none ${className}`}
      {...props}
    />
  );
}

export interface ToastProps
  extends Omit<ComponentPropsWithoutRef<typeof ToastPrimitive.Root>, "title"> {
  title: ReactNode;
  description?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
}

/**
 * Bottom-left notification toast with a hairline border and optional "Undo" action.
 */
export function Toast({
  title,
  description,
  actionLabel,
  onAction,
  className = "",
  ...props
}: ToastProps) {
  return (
    <ToastPrimitive.Root
      className={`folio-toast flex items-start justify-between gap-4 rounded-[var(--radius-2)] border border-rule bg-surface px-4 py-3 text-ink ${className}`}
      {...props}
    >
      <div className="flex flex-col gap-0.5">
        <ToastPrimitive.Title className="font-sans text-[0.875rem] font-medium leading-[1.4] text-ink">
          {title}
        </ToastPrimitive.Title>
        {description ? (
          <ToastPrimitive.Description className="font-sans text-[0.8125rem] leading-[1.4] text-graphite">
            {description}
          </ToastPrimitive.Description>
        ) : null}
      </div>

      <div className="flex shrink-0 items-center gap-3 pt-0.5">
        {actionLabel && onAction ? (
          <ToastPrimitive.Action
            altText={actionLabel}
            onClick={onAction}
            className="cursor-pointer rounded-[var(--radius-2)] font-sans text-[0.8125rem] font-medium text-oxblood underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-2"
          >
            {actionLabel}
          </ToastPrimitive.Action>
        ) : null}
        <ToastPrimitive.Close
          aria-label="Dismiss notification"
          className="t-label cursor-pointer rounded-[var(--radius-2)] px-1 text-graphite transition-colors duration-[var(--duration-fast)] ease-[var(--ease-in)] hover:text-ink focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-2"
        >
          Dismiss
        </ToastPrimitive.Close>
      </div>
    </ToastPrimitive.Root>
  );
}
