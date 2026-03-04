import { Skeleton } from "@/components/ui/skeleton";

export default function HabitsLoading() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 pb-6 md:px-6 md:pb-8">
      <div className="app-surface rounded-2xl px-6 py-5">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="mb-2 h-7 w-52" />
            <Skeleton className="h-4 w-36" />
          </div>
          <Skeleton className="h-6 w-12 rounded-full" />
        </div>
      </div>

      <section className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="app-surface grid-glow rounded-2xl px-6 py-5">
            <div className="mb-3 flex items-center justify-between">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-6 w-11 rounded-full" />
            </div>
            <Skeleton className="mb-3 h-3.5 w-20" />
            <Skeleton className="h-1.5 w-full rounded-full" />
          </div>
        ))}
      </section>

      <div className="app-surface rounded-2xl px-6 py-5">
        <Skeleton className="mb-4 h-6 w-28" />
        <div className="flex flex-col gap-3 md:flex-row">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 md:w-36" />
          <Skeleton className="h-10 w-32" />
        </div>
      </div>
    </main>
  );
}
