import { Skeleton } from '@/components/ui/skeleton';

export function LoadingState() {
  return (
    <section
      aria-label="Loading company registry"
      aria-busy="true"
      className="space-y-4"
    >
      <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <Skeleton className="h-5 w-48" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-36" />
          <Skeleton className="h-9 w-36" />
        </div>
      </div>

      <div className="glass-panel overflow-hidden rounded-[22px]">
        <div className="border-b border-[var(--color-border)] px-5 py-3.5">
          <div className="grid grid-cols-3 gap-4 sm:grid-cols-5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="hidden h-4 w-28 sm:block" />
            <Skeleton className="hidden h-4 w-20 sm:block" />
            <Skeleton className="h-4 w-16" />
          </div>
        </div>
        <div className="divide-y divide-[var(--color-border)]">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="grid grid-cols-3 items-center gap-4 px-5 py-4 sm:grid-cols-5">
              <Skeleton className="h-4 w-full max-w-[200px]" />
              <Skeleton className="h-4 w-36" />
              <Skeleton className="hidden h-4 w-32 sm:block" />
              <Skeleton className="hidden h-4 w-24 sm:block" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
