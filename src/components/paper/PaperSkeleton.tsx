import { Rule, Skeleton } from "@/components/ui";

/**
 * Reading-column shaped loading skeleton for `/paper/[id]`.
 */
export function PaperReadingSkeleton() {
  return (
    <section
      aria-label="Loading paper"
      className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8"
    >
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
        <div className="hidden min-[1200px]:flex flex-col gap-3">
          {Array.from({ length: 8 }).map((_, idx) => (
            <Skeleton key={idx} className="h-4 w-36" />
          ))}
        </div>

        <div className="flex flex-col gap-5 max-w-[68ch]">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-11/12" />
          <Skeleton className="h-5 w-36 mt-4" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-5/6" />
        </div>

        <div className="hidden min-[1200px]:flex flex-col gap-6">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      </div>
    </section>
  );
}
