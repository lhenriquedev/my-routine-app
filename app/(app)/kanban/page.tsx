"use client";

import KanbanBoard from "@/components/kanban/kanban-board";
import { Skeleton } from "@/components/ui/skeleton";
import { useTasks, useUpdateTask } from "@/lib/hooks/useTask";

function KanbanSkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, col) => (
        <div key={col} className="app-surface rounded-2xl p-4">
          <div className="mb-4 flex items-center justify-between">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="size-6 rounded-full" />
          </div>
          <div className="flex flex-col gap-3">
            {Array.from({ length: 2 }).map((_, card) => (
              <div
                key={card}
                className="rounded-lg border border-border/70 bg-card/55 px-3 py-2.5"
              >
                <Skeleton className="mb-2.5 h-4 w-full" />
                <div className="flex items-center justify-between">
                  <Skeleton className="h-5 w-16 rounded-md" />
                  <Skeleton className="h-3.5 w-14" />
                </div>
              </div>
            ))}
          </div>
          <Skeleton className="mt-3 h-9 w-full rounded-lg" />
        </div>
      ))}
    </div>
  );
}

export default function KanbanPage() {
  const tasksQuery = useTasks();
  const updateTask = useUpdateTask();

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 pb-6 md:px-6 md:pb-8">
      {tasksQuery.isLoading ? (
        <KanbanSkeleton />
      ) : (
        <KanbanBoard
          tasks={tasksQuery.data ?? []}
          onUpdate={(id, data) => {
            updateTask.mutate({ id, data });
          }}
        />
      )}
    </main>
  );
}
