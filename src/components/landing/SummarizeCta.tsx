"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonClassName } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";

/**
 * Primary hero call-to-action linking directly to `/new` when signed in,
 * or to `/login?next=%2Fnew` when signed out.
 */
export function SummarizeCta({ className = "" }: { className?: string }) {
  const [href, setHref] = useState<string>("/new");

  useEffect(() => {
    let active = true;

    try {
      const supabase = createClient();

      async function checkSession() {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!active) return;
        setHref(user ? "/new" : "/login?next=%2Fnew");
      }

      void checkSession();

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!active) return;
        setHref(session?.user ? "/new" : "/login?next=%2Fnew");
      });

      return () => {
        active = false;
        subscription.unsubscribe();
      };
    } catch {
      // If public Supabase env vars are absent (e.g. static preview), keep /new.
      return () => {
        active = false;
      };
    }
  }, []);

  return (
    <Link
      href={href}
      className={buttonClassName({
        variant: "primary",
        size: "md",
        className,
      })}
    >
      <span>Summarize a paper</span>
      <span aria-hidden="true">→</span>
    </Link>
  );
}

