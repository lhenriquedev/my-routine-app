"use client"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card"
import { useDailyLog } from "@/lib/hooks/useDailyLog"
import { useDayScore } from "@/lib/hooks/useDayScore"
import { useHealth } from "@/lib/hooks/useHealth"
import { getTodayISO } from "@/lib/utils/dates"

export default function DashboardDayNote() {
  const today = getTodayISO()
  const dailyLogQuery = useDailyLog(today)
  const healthQuery = useHealth(today)
  const { score: dayScore } = useDayScore(today)

  const fallbackNote = `Seu score atual esta em ${dayScore}. ${
    healthQuery.data?.went_to_gym
      ? "Treino registrado hoje."
      : "Sem treino registrado ainda."
  } Foque nas tarefas de maior impacto para encerrar o dia com consistencia.`

  return (
    <Card className="app-surface rounded-2xl py-4">
      <CardHeader>
        <CardDescription className="label-overline cursor-pointer hover:text-foreground transition-colors">
          + Nota do dia
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm leading-relaxed text-muted-foreground italic">
          {dailyLogQuery.data?.notes ?? fallbackNote}
        </p>
      </CardContent>
    </Card>
  )
}
