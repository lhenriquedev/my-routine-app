import { Skeleton } from "@/components/ui/skeleton";

export default function HistoryLoading() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 pb-6 md:px-6 md:pb-8">
      <div className="app-surface rounded-2xl px-6 py-5">
        <Skeleton className="mb-2 h-6 w-20" />
        <Skeleton className="mb-4 h-4 w-28" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-52" />
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-4 w-40" />
        </div>
      </div>

      <div className="app-surface rounded-2xl px-6 py-5">
        <Skeleton className="mb-4 h-6 w-56" />
        <Skeleton className="h-[280px] w-full rounded-lg" />
      </div>
    </main>
  );
}
