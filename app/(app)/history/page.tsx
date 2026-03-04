"use client";

import EmptyState from "@/components/empty-state";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useInsights } from "@/lib/hooks/useInsights";
import type { DailyLog } from "@/lib/types";
import { useQuery } from "@tanstack/react-query";
import { ChartNoAxesCombined } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

async function fetchDailyLogs() {
  const response = await fetch("/api/daily-logs");

  if (!response.ok) {
    throw new Error("Failed to fetch daily logs");
  }

  return (await response.json()) as DailyLog[];
}

export default function HistoryPage() {
  const router = useRouter();
  const insightsQuery = useInsights();
  const logsQuery = useQuery({
    queryKey: ["daily-logs-history"],
    queryFn: fetchDailyLogs,
  });

  const trendData = (logsQuery.data ?? [])
    .slice(0, 30)
    .reverse()
    .map((log) => ({
      date: log.date.slice(5),
      mood: log.mood ?? 0,
      energy: log.energy_level ?? 0,
    }));

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 pb-6 md:px-6 md:pb-8">
      <Card className="app-surface rounded-2xl py-4">
        <CardHeader>
          <CardTitle className="display-serif text-xl">Insights</CardTitle>
          <CardDescription>Ultimos 90 dias</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {insightsQuery.isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-4 w-52" />
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-4 w-40" />
            </div>
          ) : (
            <>
              <p>
                Humor com academia:{" "}
                {insightsQuery.data?.correlation_gym_mood.mood_with_gym ?? "-"}
              </p>
              <p>
                Humor sem academia:{" "}
                {insightsQuery.data?.correlation_gym_mood.mood_without_gym ??
                  "-"}
              </p>
              <p>
                Dias de academia:{" "}
                {insightsQuery.data?.correlation_gym_mood.gym_days ?? 0}
              </p>
            </>
          )}
        </CardContent>
      </Card>

      <Card className="app-surface rounded-2xl py-4">
        <CardHeader>
          <CardTitle className="display-serif text-xl">
            Tendencia de humor e energia
          </CardTitle>
        </CardHeader>
        <CardContent>
          {logsQuery.isLoading ? (
            <Skeleton className="h-[280px] w-full rounded-lg" />
          ) : trendData.length === 0 ? (
            <EmptyState
              icon={ChartNoAxesCombined}
              title="Sem registros ainda"
              description="Preencha sua rotina diaria para visualizar tendencias aqui"
              action={{
                label: "Ir para Rotina",
                onClick: () => router.push("/routine"),
              }}
            />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={trendData}>
                <XAxis dataKey="date" />
                <YAxis domain={[0, 5]} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="mood"
                  stroke="#0f766e"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="energy"
                  stroke="#1d4ed8"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
