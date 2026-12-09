export interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = "h-4 w-full" }: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className={`folio-skeleton block rounded-[var(--radius-2)] ${className}`}
    />
  );
}
