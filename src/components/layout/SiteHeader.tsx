"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AccountMenu } from "@/app/(auth)/AccountMenu";
import { SITE } from "@/lib/site";
import { ThemeToggle } from "./ThemeToggle";

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="border-b-[length:var(--rule-hairline)] border-rule bg-bg">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-10">
          <Link
            href="/"
            className="font-display text-[24px] leading-none tracking-[-0.01em] text-ink focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-2 rounded-[var(--radius-2)]"
          >
            {SITE.name}
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
            {SITE.nav.map((item) => {
              const isActive =
                item.href !== "/#about" && pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`font-sans text-[0.9375rem] leading-[1.4] transition-colors duration-[var(--duration-fast)] ease-[var(--ease-in)] rounded-[var(--radius-2)] focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-2 ${
                    isActive
                      ? "font-medium text-ink underline decoration-oxblood decoration-2 underline-offset-[6px]"
                      : "text-graphite hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:block">
            <ThemeToggle />
          </div>
          <div id="account-slot" className="empty:hidden">
            <AccountMenu />
          </div>

          <DialogPrimitive.Root open={menuOpen} onOpenChange={setMenuOpen}>
            <DialogPrimitive.Trigger asChild>
              <button
                type="button"
                aria-label="Open navigation menu"
                className="md:hidden cursor-pointer rounded-[var(--radius-2)] border border-rule bg-surface px-3 py-1.5 font-sans text-[0.875rem] font-medium text-ink transition-colors duration-[var(--duration-fast)] ease-[var(--ease-in)] hover:border-ink focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-2"
              >
                Menu
              </button>
            </DialogPrimitive.Trigger>

            <DialogPrimitive.Portal>
              <DialogPrimitive.Overlay className="folio-overlay fixed inset-0 z-40 bg-ink/30" />
              <DialogPrimitive.Content
                aria-describedby={undefined}
                className="folio-drawer fixed inset-0 z-50 flex h-dvh w-full flex-col bg-bg text-ink focus:outline-none"
              >
                <div className="flex h-16 items-center justify-between border-b-[length:var(--rule-hairline)] border-rule px-4 sm:px-6">
                  <DialogPrimitive.Title className="font-display text-[24px] leading-none tracking-[-0.01em] text-ink">
                    {SITE.name}
                  </DialogPrimitive.Title>
                  <DialogPrimitive.Close
                    aria-label="Close navigation menu"
                    className="t-label cursor-pointer rounded-[var(--radius-2)] px-2 py-1 text-graphite hover:text-oxblood focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-2"
                  >
                    Close
                  </DialogPrimitive.Close>
                </div>

                <nav
                  aria-label="Mobile navigation"
                  className="flex flex-1 flex-col justify-between px-4 py-8 sm:px-6"
                >
                  <ul className="flex flex-col divide-y divide-rule border-y border-rule">
                    {SITE.nav.map((item) => {
                      const isActive =
                        item.href !== "/#about" &&
                        pathname.startsWith(item.href);
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={() => setMenuOpen(false)}
                            aria-current={isActive ? "page" : undefined}
                            className={`flex items-center justify-between py-4 font-serif text-[1.25rem] leading-[1.3] focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-2 ${
                              isActive
                                ? "text-oxblood underline decoration-oxblood decoration-2 underline-offset-4"
                                : "text-ink"
                            }`}
                          >
                            <span>{item.label}</span>
                            <span aria-hidden="true" className="font-sans text-graphite">
                              →
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="flex flex-col gap-3 border-t border-rule pt-6">
                    <span className="t-label text-graphite">Theme</span>
                    <ThemeToggle className="self-start" />
                  </div>
                </nav>
              </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
          </DialogPrimitive.Root>
        </div>
      </div>
    </header>
  );
}
