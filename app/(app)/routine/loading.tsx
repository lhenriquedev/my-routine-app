import { Skeleton } from "@/components/ui/skeleton";

export default function RoutineLoading() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 pb-6 md:px-6 md:pb-8">
      <div className="app-surface rounded-2xl px-6 py-5">
        <Skeleton className="mb-2 h-7 w-44" />
        <Skeleton className="h-4 w-72" />
      </div>

      <section className="grid gap-4 xl:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="app-surface rounded-2xl px-6 py-5">
            <div className="mb-4 flex items-center gap-3">
              <Skeleton className="size-11 rounded-lg" />
              <div>
                <Skeleton className="mb-1.5 h-5 w-28" />
                <Skeleton className="h-3.5 w-40" />
              </div>
            </div>
            <div className="space-y-4">
              <Skeleton className="h-10 w-full rounded-lg" />
              <Skeleton className="h-10 w-full rounded-lg" />
              <Skeleton className="h-10 w-32 rounded-lg" />
            </div>
          </div>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <div className="app-surface rounded-2xl px-6 py-5">
          <div className="mb-4 flex items-center gap-3">
            <Skeleton className="size-11 rounded-lg" />
            <div>
              <Skeleton className="mb-1.5 h-5 w-28" />
              <Skeleton className="h-3.5 w-40" />
            </div>
          </div>
          <div className="space-y-4">
            <Skeleton className="h-10 w-full rounded-lg" />
            <Skeleton className="h-28 w-full rounded-lg" />
          </div>
        </div>

        <div className="app-surface rounded-2xl px-6 py-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <Skeleton className="mb-1.5 h-5 w-40" />
              <Skeleton className="h-3.5 w-56" />
            </div>
            <Skeleton className="h-6 w-24 rounded-full" />
          </div>
          <div className="space-y-3">
            <Skeleton className="h-4 w-64" />
            <Skeleton className="h-4 w-56" />
            <Skeleton className="h-4 w-40" />
            <Skeleton className="mt-3 h-10 w-full rounded-lg" />
          </div>
        </div>
      </section>
    </main>
  );
}
