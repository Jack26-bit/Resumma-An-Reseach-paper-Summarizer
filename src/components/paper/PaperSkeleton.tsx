import { Rule, Skeleton } from "@/components/ui";

/**
 * Reading-column shaped skeleton lines for the summarizing and loading states.
 */
export function ReadingColumnSkeleton() {
  return (
    <div
      aria-label="Loading summary column"
      className="flex min-w-0 max-w-[68ch] flex-col gap-9"
    >
      {/* TL;DR shape with 2px brass-toned left border placeholder */}
      <div className="flex flex-col gap-3">
        <Skeleton className="h-3.5 w-16" />
        <div className="border-l-[length:var(--rule-heavy)] border-rule pl-5 flex flex-col gap-2.5">
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-11/12" />
          <Skeleton className="h-6 w-3/4" />
        </div>
      </div>

      {/* Section shapes */}
      {[1, 2, 3].map((idx) => (
        <div
          key={idx}
          className="flex flex-col gap-4 border-t-[length:var(--rule-hairline)] border-rule pt-7"
        >
          <Skeleton className="h-4 w-36" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-10/12" />
          </div>
          <div className="flex flex-col gap-2">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-4/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Full-page reading-column shaped loading skeleton for `/paper/[id]`.
 */
export function PaperReadingSkeleton() {
  return (
    <section
      aria-label="Loading paper"
      className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <Skeleton className="h-5 w-20" />
        <div className="flex gap-2">
          <Skeleton className="h-8 w-36" />
          <Skeleton className="h-8 w-16" />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <Skeleton className="h-4 w-56" />
        <Skeleton className="h-11 w-4/5 max-w-[680px]" />
        <Skeleton className="h-5 w-64" />
      </div>

      <Rule className="my-6" />

      <div className="flex gap-6 border-b border-rule pb-2.5">
        <Skeleton className="h-5 w-14" />
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-5 w-12" />
      </div>

      <div className="mt-4 border-y border-rule py-3">
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 min-[1200px]:grid-cols-[200px_minmax(0,68ch)_300px] min-[1200px]:justify-between">
        <div className="hidden min-[1200px]:flex flex-col gap-3 border-t border-rule pt-3">
          {Array.from({ length: 9 }).map((_, idx) => (
            <Skeleton key={idx} className="h-4 w-36" />
          ))}
        </div>

        <ReadingColumnSkeleton />

        <div className="hidden min-[1200px]:flex flex-col gap-6">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      </div>
    </section>
  );
}
