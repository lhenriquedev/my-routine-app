"use client"

import EmptyState from "@/components/empty-state"
import CreateTaskSheet from "@/components/kanban/CreateTaskSheet"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { CATEGORY_COLORS } from "@/lib/constants"
import { useTasks } from "@/lib/hooks/useTask"
import { Check, ListTodo, Plus } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function DashboardTaskList() {
  const [sheetOpen, setSheetOpen] = useState(false)
  const router = useRouter()
  const tasksQuery = useTasks("today")
  const taskItems = tasksQuery.data ?? []

  return (
    <Card className="app-surface rounded-2xl py-4 lg:col-span-3">
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <CardTitle className="display-serif text-xl">
          Tarefas de Hoje
        </CardTitle>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSheetOpen(true)}
          >
            <Plus className="size-3.5" />
            Nova Tarefa
          </Button>
          <Link
            href="/kanban"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Ver Kanban &rarr;
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {tasksQuery.isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full rounded-lg" />
          ))
        ) : taskItems.length ? (
          taskItems.map((task) => (
            <div
              key={task.id}
              className="flex items-center justify-between rounded-lg border border-border/70 bg-card/55 px-3 py-2"
            >
              <div className="flex items-center gap-3">
                <div className="flex size-4 items-center justify-center rounded-[4px] border border-muted-foreground/40">
                  {task.status === "done" && (
                    <Check className="size-3 text-primary" />
                  )}
                </div>
                <p
                  className={`text-sm ${task.status === "done" ? "text-muted-foreground line-through" : "text-foreground"}`}
                >
                  {task.title}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {task.category ? (
                  <div className="flex items-center gap-1.5 rounded-full bg-muted/30 px-2.5 py-0.5">
                    <span
                      className={`size-1.5 rounded-full ${
                        CATEGORY_COLORS[task.category] ??
                        CATEGORY_COLORS["Outros"]
                      }`}
                    />
                    <span className="text-xs text-muted-foreground">
                      {task.category}
                    </span>
                  </div>
                ) : null}
              </div>
            </div>
          ))
        ) : (
          <EmptyState
            icon={ListTodo}
            title="Nenhuma tarefa para hoje"
            description="Adicione tarefas no Kanban e mova para a coluna Hoje"
            action={{
              label: "Ir para Kanban",
              onClick: () => router.push("/kanban"),
            }}
            compact
          />
        )}
      </CardContent>

      <CreateTaskSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        defaultStatus="today"
      />
    </Card>
  )
}
