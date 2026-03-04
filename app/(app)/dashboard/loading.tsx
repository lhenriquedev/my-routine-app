import { Skeleton } from "@/components/ui/skeleton"

export default function DashboardLoading() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 pb-6 md:px-6 md:pb-8">
      <section className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="app-surface grid-glow rounded-2xl px-6 py-5">
            <Skeleton className="mb-3 h-3 w-24" />
            <Skeleton className="mb-2 h-9 w-20" />
            <Skeleton className="mb-4 h-3.5 w-32" />
            <Skeleton className="h-1.5 w-full rounded-full" />
          </div>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-5">
        <div className="app-surface rounded-2xl px-6 py-5 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <Skeleton className="h-6 w-36" />
            <Skeleton className="h-4 w-24" />
          </div>
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full rounded-lg" />
            ))}
          </div>
        </div>

        <div className="app-surface rounded-2xl px-6 py-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-20" />
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-11 w-full rounded-lg" />
            ))}
          </div>
        </div>
      </section>

      <div className="app-surface rounded-2xl px-6 py-5">
        <Skeleton className="mb-3 h-3 w-20" />
        <Skeleton className="h-4 w-full max-w-lg" />
      </div>
    </main>
  )
}
