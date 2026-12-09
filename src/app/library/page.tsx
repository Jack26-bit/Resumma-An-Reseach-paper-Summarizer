import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LibraryClient } from "@/components/library/LibraryClient";
import { Eyebrow, Rule, Skeleton } from "@/components/ui";
import { listPapers } from "@/lib/data/papers.server";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Library",
};

async function LibraryFeed() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=%2Flibrary");
  }

  const result = await listPapers();
  return <LibraryClient initialResult={result} />;
}

function LibraryFallback() {
  return (
    <section className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3">
        <Eyebrow index="§" label="LIBRARY" />
        <h1 className="font-display text-[clamp(2.5rem,2.1rem+1.6vw,3.5rem)] leading-[1.06] tracking-[-0.01em] text-ink">
          Your reading desk
        </h1>
      </div>
      <Rule className="my-6" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <Skeleton key={idx} className="h-56 w-full" />
        ))}
      </div>
    </section>
  );
}

export default function LibraryPage() {
  return (
    <Suspense fallback={<LibraryFallback />}>
      <LibraryFeed />
    </Suspense>
  );
}
