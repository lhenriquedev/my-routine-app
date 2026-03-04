"use client"

import EmptyState from "@/components/empty-state"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useHabits } from "@/lib/hooks/useHabits"
import { useHabitLogs } from "@/lib/hooks/useHabitLogs"
import { getTodayISO } from "@/lib/utils/dates"
import { Check, Circle } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function DashboardHabitGrid() {
  const router = useRouter()
  const today = getTodayISO()
  const habitsQuery = useHabits(true)
  const habitLogsQuery = useHabitLogs(today)

  const habitMap = new Map(
    (habitLogsQuery.data ?? []).map((item) => [item.habit_id, item]),
  )
  const habits = habitsQuery.data ?? []

  return (
    <Card className="app-surface rounded-2xl py-4 lg:col-span-2">
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <CardTitle className="display-serif text-xl">
          Habitos do Dia
        </CardTitle>
        <Link
          href="/habits"
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          Gerenciar &rarr;
        </Link>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {habitsQuery.isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-11 w-full rounded-lg" />
          ))
        ) : habits.length === 0 ? (
          <div className="col-span-full">
            <EmptyState
              icon={Circle}
              title="Nenhum habito configurado"
              description="Crie seus habitos para acompanhar diariamente"
              action={{
                label: "Criar habito",
                onClick: () => router.push("/habits"),
              }}
              compact
            />
          </div>
        ) : (
          habits.slice(0, 6).map((habit) => {
            const current = habitMap.get(habit.id)
            const done = Boolean(current?.completed)

            return (
              <div
                key={habit.id}
                className={`rounded-lg border px-3 py-2.5 text-sm transition-colors ${
                  done
                    ? "border-primary/35 bg-primary/12 text-primary"
                    : "border-border/70 bg-card/45 text-foreground hover:bg-card/70"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {habit.icon && (
                      <span className="shrink-0">{habit.icon}</span>
                    )}
                    <span className="truncate">{habit.name}</span>
                  </div>
                  <span className="shrink-0">
                    {done ? (
                      <Check className="size-3.5" />
                    ) : (
                      <span className="text-xs">○</span>
                    )}
                  </span>
                </div>
              </div>
            )
          })
        )}
      </CardContent>
    </Card>
  )
}
