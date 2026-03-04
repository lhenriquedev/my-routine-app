"use client";

import KanbanCard from "@/components/kanban/kanban-card";
import CreateTaskSheet from "@/components/kanban/CreateTaskSheet";
import type { Task, TaskStatus } from "@/lib/types";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Plus } from "lucide-react";
import { useState } from "react";

interface KanbanColumnProps {
  title: string;
  status: TaskStatus;
  tasks: Task[];
}

const STATUS_BADGE_STYLES: Record<TaskStatus, string> = {
  backlog: "bg-muted/80 text-muted-foreground",
  today: "bg-amber-400/20 text-amber-400",
  doing: "bg-sky-400/20 text-sky-400",
  done: "bg-primary/20 text-primary",
};

export default function KanbanColumn({
  title,
  status,
  tasks,
}: KanbanColumnProps) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const { setNodeRef } = useDroppable({ id: status });

  return (
    <div className="app-surface flex flex-col rounded-2xl p-4">
      <div className="mb-4 flex items-center justify-between">
        <span className="label-overline font-semibold text-foreground">
          {title}
        </span>
        <span
          className={`grid size-6 place-content-center rounded-full text-xs font-semibold ${STATUS_BADGE_STYLES[status]}`}
        >
          {tasks.length}
        </span>
      </div>

      <SortableContext
        items={tasks.map((task) => task.id)}
        strategy={verticalListSortingStrategy}
      >
        <div ref={setNodeRef} className="flex min-h-32 flex-1 flex-col gap-3">
          {tasks.map((task) => (
            <KanbanCard key={task.id} task={task} />
          ))}
        </div>
      </SortableContext>

      <button
        type="button"
        onClick={() => setSheetOpen(true)}
        className="mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-border/60 text-sm text-muted-foreground transition-colors hover:border-border hover:bg-card/60 hover:text-foreground"
      >
        <Plus className="size-3.5" />
        Adicionar
      </button>

      <CreateTaskSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        defaultStatus={status}
      />
    </div>
  );
}
