import { Eyebrow, Rule, Skeleton } from "@/components/ui";

/** Skeleton grid matching CatalogueCard dimensions for loading and retry states. */
export function LibraryCardsSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      aria-label="Loading papers"
      className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col justify-between overflow-hidden rounded-[var(--radius-2)] border border-rule bg-surface"
        >
          <div className="flex flex-col gap-5 p-5">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <Skeleton className="h-3.5 w-20" />
                <Skeleton className="h-3.5 w-24" />
              </div>
              <Skeleton className="h-6 w-5/6" />
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
            </div>
            <div className="flex flex-col gap-2 border-t-[length:var(--rule-hairline)] border-rule pt-3">
              <Skeleton className="h-3.5 w-44" />
              <Skeleton className="h-3.5 w-28" />
            </div>
          </div>
          <div aria-hidden="true" className="h-[2px] w-full bg-rule" />
        </div>
      ))}
    </div>
  );
}

/** Full-page skeleton shell shown while the Library server boundary streams. */
export function LibraryPageSkeleton() {
  return (
    <section className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3">
        <Eyebrow index="§" label="LIBRARY" />
        <h1 className="font-display text-[clamp(2.5rem,2.1rem+1.6vw,3.5rem)] leading-[1.06] tracking-[-0.01em] text-ink">
          Your reading desk
        </h1>
      </div>
      <Rule className="my-6" />
      <LibraryCardsSkeleton />
    </section>
  );
}
