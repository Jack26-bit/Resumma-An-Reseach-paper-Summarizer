"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTrigger,
  Rule,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  buttonClassName,
} from "@/components/ui";
import { createClient } from "@/lib/supabase/client";
import { signOutAction } from "./actions";

type AccountState =
  | { status: "loading" }
  | { status: "signed-out" }
  | { status: "signed-in"; email: string };

/**
 * Header account control: renders a quiet "Sign in" link when signed out,
 * or the truncated mono email opening a compact Radix Drawer menu when signed in.
 */
export function AccountMenu() {
  const pathname = usePathname();
  const [account, setAccount] = useState<AccountState>({ status: "loading" });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    async function syncUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (user?.email) {
        setAccount({ status: "signed-in", email: user.email });
      } else {
        setAccount({ status: "signed-out" });
      }
    }

    void syncUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      if (session?.user?.email) {
        setAccount({ status: "signed-in", email: session.user.email });
      } else {
        setAccount({ status: "signed-out" });
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [pathname]);

  if (account.status === "loading") {
    return null;
  }

  if (account.status === "signed-out") {
    return (
      <Link
        href="/login"
        className={buttonClassName({ variant: "quiet", size: "sm" })}
      >
        Sign in
      </Link>
    );
  }

  return (
    <TooltipProvider delayDuration={300}>
      <Drawer open={open} onOpenChange={setOpen}>
        <Tooltip>
          <TooltipTrigger asChild>
            <DrawerTrigger asChild>
              <button
                type="button"
                aria-label={`Account menu for ${account.email}`}
                className="inline-flex max-w-[135px] sm:max-w-[200px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-2)] border border-rule bg-surface px-2.5 py-1.5 text-ink transition-colors duration-[var(--duration-fast)] ease-[var(--ease-in)] hover:border-ink focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-2"
              >
                <span className="t-mono truncate">{account.email}</span>
              </button>
            </DrawerTrigger>
          </TooltipTrigger>
          <TooltipContent>
            <span className="t-mono">{account.email}</span>
          </TooltipContent>
        </Tooltip>

        <DrawerContent
          title="Reader’s card"
          description={
            <span className="t-mono break-all text-graphite">
              {account.email}
            </span>
          }
          className="sm:max-w-[320px]"
        >
          <nav aria-label="Account menu" className="flex flex-col gap-3">
            <DrawerClose asChild>
              <Link
                href="/library"
                className={buttonClassName({
                  variant: "secondary",
                  className: "w-full justify-between",
                })}
              >
                <span>Library</span>
                <span aria-hidden="true">→</span>
              </Link>
            </DrawerClose>

            <Rule className="my-2" />

            <form action={signOutAction} onSubmit={() => setOpen(false)}>
              <Button type="submit" variant="primary" className="w-full">
                Sign out
              </Button>
            </form>
          </nav>
        </DrawerContent>
      </Drawer>
    </TooltipProvider>
  );
}
