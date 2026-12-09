"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
import type { ComponentPropsWithoutRef } from "react";

export const Tabs = TabsPrimitive.Root;

export function TabsList({
  className = "",
  ...props
}: ComponentPropsWithoutRef<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      className={`flex items-center gap-6 border-b-[length:var(--rule-hairline)] border-rule ${className}`}
      {...props}
    />
  );
}

export function TabsTrigger({
  className = "",
  ...props
}: ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      className={`relative -mb-px cursor-pointer border-b-[length:var(--rule-heavy)] border-transparent pb-2.5 pt-1 font-sans text-[0.9375rem] font-medium text-graphite transition-colors duration-[var(--duration-fast)] ease-[var(--ease-in)] hover:text-ink data-[state=active]:border-oxblood data-[state=active]:text-ink focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    />
  );
}

export function TabsContent({
  className = "",
  ...props
}: ComponentPropsWithoutRef<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      className={`pt-5 focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-2 ${className}`}
      {...props}
    />
  );
}
