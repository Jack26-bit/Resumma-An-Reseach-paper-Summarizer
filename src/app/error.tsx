"use client";

import Link from "next/link";
import { Button, Eyebrow, Rule, buttonClassName } from "@/components/ui";

export interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <section className="mx-auto flex max-w-[1200px] flex-col items-start gap-6 px-4 py-20 sm:px-6 lg:px-8">
      <Eyebrow label="Interrupted" />
      <h1 className="t-title text-ink">
        This page could not be rendered.
      </h1>
      <Rule variant="hairline" className="max-w-md" />
      <p className="t-reading text-graphite">
        An unexpected error occurred while loading this view. You can try
        loading the page again or return to your library.
      </p>
      {error.digest ? (
        <p className="t-mono text-graphite">Reference: {error.digest}</p>
      ) : null}
      <div className="flex flex-wrap items-center gap-4">
        <Button variant="primary" onClick={reset}>
          Try again
        </Button>
        <Link
          href="/library"
          className={buttonClassName({ variant: "quiet" })}
        >
          <span>Return to library</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
