"use client";

import CreateTaskForm from "@/components/kanban/CreateTaskForm";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { TaskStatus } from "@/lib/types";

interface CreateTaskSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultStatus?: TaskStatus;
}

export default function CreateTaskSheet({
  open,
  onOpenChange,
  defaultStatus,
}: CreateTaskSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Nova Tarefa</SheetTitle>
          <SheetDescription>
            Preencha os campos para criar uma nova tarefa.
          </SheetDescription>
        </SheetHeader>
        <CreateTaskForm
          defaultStatus={defaultStatus}
          onSuccess={() => onOpenChange(false)}
        />
      </SheetContent>
    </Sheet>
  );
}
