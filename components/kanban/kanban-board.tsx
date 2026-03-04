"use client";

import KanbanColumn from "@/components/kanban/kanban-column";
import type { Task, TaskStatus, UpdateTask } from "@/lib/types";
import {
  DndContext,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";

interface KanbanBoardProps {
  tasks: Task[];
  onUpdate: (id: string, data: UpdateTask) => void;
}

const COLUMNS: Array<{ title: string; status: TaskStatus }> = [
  { title: "Backlog", status: "backlog" },
  { title: "Hoje", status: "today" },
  { title: "Em andamento", status: "doing" },
  { title: "Concluido", status: "done" },
];

export default function KanbanBoard({ tasks, onUpdate }: KanbanBoardProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
  );

  function getStatusByDropTarget(targetId: string) {
    const statusList: TaskStatus[] = ["backlog", "today", "doing", "done"];

    if (statusList.includes(targetId as TaskStatus)) {
      return targetId as TaskStatus;
    }

    const foundTask = tasks.find((task) => task.id === targetId);
    return foundTask?.status;
  }

  function handleDragEnd(event: DragEndEvent) {
    const activeId = String(event.active.id);
    const overId = event.over?.id ? String(event.over.id) : null;

    if (!overId) {
      return;
    }

    const activeTask = tasks.find((task) => task.id === activeId);
    if (!activeTask) {
      return;
    }

    const destinationStatus = getStatusByDropTarget(overId);
    if (!destinationStatus || destinationStatus === activeTask.status) {
      return;
    }

    onUpdate(activeTask.id, { status: destinationStatus });
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragEnd={handleDragEnd}
    >
      <div className="grid gap-4 lg:grid-cols-4">
        {COLUMNS.map((column) => (
          <KanbanColumn
            key={column.status}
            title={column.title}
            status={column.status}
            tasks={tasks.filter((task) => task.status === column.status)}
          />
        ))}
      </div>
    </DndContext>
  );
}
