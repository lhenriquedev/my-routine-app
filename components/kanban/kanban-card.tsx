"use client";

import type { Task, TaskPriority } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Clock } from "lucide-react";

interface KanbanCardProps {
  task: Task;
}

const PRIORITY_DOT: Record<TaskPriority, string> = {
  high: "bg-rose-400",
  medium: "bg-amber-400",
  low: "bg-emerald-400",
};

export default function KanbanCard({ task }: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, data: { status: task.status } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "cursor-grab rounded-lg border border-border/70 bg-card/55 px-3 py-2.5 active:cursor-grabbing",
        isDragging && "opacity-60",
      )}
      {...attributes}
      {...listeners}
    >
      <p className="mb-2 text-sm text-foreground">{task.title}</p>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {task.status === "today" && (
            <Clock className="size-3 text-muted-foreground/60" />
          )}
          {task.category && (
            <span className="rounded-md bg-muted/50 px-2 py-0.5 text-xs text-muted-foreground">
              {task.category}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <span
            className={`size-1.5 rounded-full ${PRIORITY_DOT[task.priority]}`}
          />
          <span className="text-xs text-muted-foreground">{task.priority}</span>
        </div>
      </div>
    </div>
  );
}
