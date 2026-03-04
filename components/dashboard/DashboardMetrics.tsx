"use client"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import MetricCardSkeleton from "@/components/dashboard/MetricCardSkeleton"
import { useTasks } from "@/lib/hooks/useTask"
import { useHabitLogs } from "@/lib/hooks/useHabitLogs"
import { useDailyLog } from "@/lib/hooks/useDailyLog"
import { getTodayISO } from "@/lib/utils/dates"

export default function DashboardMetrics() {
  const today = getTodayISO()
  const tasksQuery = useTasks("today")
  const habitLogsQuery = useHabitLogs(today)
  const dailyLogQuery = useDailyLog(today)

  const taskItems = tasksQuery.data ?? []
  const pendingTasks = taskItems.filter((t) => t.status !== "done").length
  const completedTasks = taskItems.length - pendingTasks
  const taskProgress = taskItems.length
    ? Math.round((completedTasks / taskItems.length) * 100)
    : 0

  const totalHabits = habitLogsQuery.data?.length ?? 0
  const completedHabits =
    habitLogsQuery.data?.filter((h) => h.completed).length ?? 0
  const habitsProgress =
    totalHabits > 0 ? Math.round((completedHabits / totalHabits) * 100) : 0

  return (
    <section className="grid gap-4 md:grid-cols-3">
      {tasksQuery.isLoading ? (
        <MetricCardSkeleton />
      ) : (
        <Card className="app-surface grid-glow rounded-2xl py-4">
          <CardHeader className="gap-2">
            <CardDescription className="label-overline">
              Tarefas hoje
            </CardDescription>
            <CardTitle className="display-serif text-4xl leading-none font-semibold text-foreground">
              {completedTasks} / {taskItems.length || 0}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {pendingTasks} ainda pendentes
            </p>
          </CardHeader>
          <CardContent>
            <div className="metric-bar">
              <span style={{ width: `${taskProgress}%` }} />
            </div>
          </CardContent>
        </Card>
      )}

      {habitLogsQuery.isLoading ? (
        <MetricCardSkeleton />
      ) : (
        <Card className="app-surface grid-glow rounded-2xl border-amber-400/30 py-4">
          <CardHeader className="gap-2">
            <CardDescription className="label-overline">
              Habitos
            </CardDescription>
            <CardTitle className="display-serif text-4xl leading-none font-semibold text-foreground">
              {completedHabits} / {totalHabits || 0}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {totalHabits - completedHabits > 0
                ? `${totalHabits - completedHabits} faltando`
                : "Concluido"}
            </p>
          </CardHeader>
          <CardContent>
            <div className="metric-bar">
              <span style={{ width: `${habitsProgress}%` }} />
            </div>
          </CardContent>
        </Card>
      )}

      {dailyLogQuery.isLoading ? (
        <MetricCardSkeleton />
      ) : (
        <Card className="app-surface grid-glow rounded-2xl border-sky-400/30 py-4">
          <CardHeader className="gap-2">
            <CardDescription className="label-overline">
              Sono ontem
            </CardDescription>
            <CardTitle className="display-serif text-4xl leading-none font-semibold text-foreground">
              {dailyLogQuery.data?.sleep_hours ?? "-"}h
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Qualidade: {dailyLogQuery.data?.sleep_quality ?? "-"} / 5
            </p>
          </CardHeader>
          <CardContent>
            <div className="metric-bar">
              <span
                style={{
                  width: `${((dailyLogQuery.data?.sleep_quality ?? 0) / 5) * 100}%`,
                }}
              />
            </div>
          </CardContent>
        </Card>
      )}
    </section>
  )
}
