"use client";

import EmptyState from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useHabitLogs, useUpsertHabitLog } from "@/lib/hooks/useHabitLogs";
import { useCreateHabit, useHabits } from "@/lib/hooks/useHabits";
import { getTodayISO } from "@/lib/utils/dates";
import { ListTodo } from "lucide-react";
import { useState } from "react";

function HabitCardSkeleton() {
  return (
    <Card className="app-surface grid-glow rounded-2xl py-4">
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-6 w-11 rounded-full" />
        </div>
        <Skeleton className="h-3.5 w-20" />
        <Skeleton className="h-1.5 w-full rounded-full" />
      </CardContent>
    </Card>
  );
}

export default function HabitsPage() {
  const today = getTodayISO();
  const habitsQuery = useHabits(true);
  const habitLogsQuery = useHabitLogs(today);
  const createHabit = useCreateHabit();
  const upsertHabitLog = useUpsertHabitLog();

  const [name, setName] = useState("");
  const [goal, setGoal] = useState("1");

  const logByHabitId = new Map(
    (habitLogsQuery.data ?? []).map((log) => [log.habit_id, log]),
  );

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 pb-6 md:px-6 md:pb-8">
      <Card className="app-surface rounded-2xl py-4">
        <CardHeader className="flex flex-row items-center justify-between gap-3">
          <div>
            <CardTitle className="display-serif text-2xl">
              Habitos em Progresso
            </CardTitle>
            <CardDescription>Checklist diario de {today}</CardDescription>
          </div>
          <Badge className="rounded-full bg-primary/15 px-3 text-primary">
            {
              (habitLogsQuery.data ?? []).filter((habit) => habit.completed)
                .length
            }
            /{habitLogsQuery.data?.length ?? 0}
          </Badge>
        </CardHeader>
      </Card>

      <section className="grid gap-4 lg:grid-cols-2">
        {habitsQuery.isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <HabitCardSkeleton key={i} />)
        ) : (habitsQuery.data ?? []).length === 0 ? (
          <div className="col-span-full">
            <Card className="app-surface rounded-2xl py-4">
              <CardContent>
                <EmptyState
                  icon={ListTodo}
                  title="Nenhum habito ativo"
                  description="Crie seu primeiro habito para comecar a acompanhar sua consistencia"
                  action={{
                    label: "Criar primeiro habito",
                    onClick: () => {
                      document.getElementById("new-habit-input")?.focus();
                    },
                  }}
                />
              </CardContent>
            </Card>
          </div>
        ) : (
          (habitsQuery.data ?? []).map((habit) => {
            const currentLog = logByHabitId.get(habit.id);

            if (habit.type === "boolean") {
              const completed = currentLog?.completed ?? false;

              return (
                <Card
                  key={habit.id}
                  className="app-surface grid-glow rounded-2xl py-4"
                >
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-lg font-semibold text-foreground">
                        {habit.name}
                      </p>
                      <button
                        type="button"
                        className={`h-6 w-11 rounded-full border transition ${
                          completed
                            ? "border-primary/40 bg-primary/30"
                            : "border-border/80 bg-muted/60"
                        }`}
                        onClick={() => {
                          upsertHabitLog.mutate({
                            habit_id: habit.id,
                            date: today,
                            completed: !completed,
                            value: !completed ? 1 : 0,
                          });
                        }}
                      >
                        <span
                          className={`block size-5 rounded-full bg-card transition ${
                            completed ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>
                    <p className="text-sm text-muted-foreground">Este mes</p>
                    <div className="metric-bar">
                      <span style={{ width: completed ? "100%" : "0%" }} />
                    </div>
                  </CardContent>
                </Card>
              );
            }

            const value = currentLog?.value ?? 0;
            const progress = habit.goal
              ? Math.min((value / habit.goal) * 100, 100)
              : 0;

            return (
              <Card
                key={habit.id}
                className="app-surface grid-glow rounded-2xl py-4"
              >
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-lg font-semibold text-foreground">
                      {habit.name}
                    </p>
                    <Badge className="rounded-full bg-muted/70 px-3 text-muted-foreground">
                      Meta {habit.goal ?? 0} {habit.unit ?? ""}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      className="h-9 w-28 border-border/80 bg-card/60"
                      defaultValue={value}
                      onBlur={(event) => {
                        const currentValue = Number(event.target.value || 0);
                        const completed = habit.goal
                          ? currentValue >= habit.goal
                          : currentValue > 0;

                        upsertHabitLog.mutate({
                          habit_id: habit.id,
                          date: today,
                          completed,
                          value: currentValue,
                        });
                      }}
                    />
                    <p className="text-sm text-muted-foreground">
                      registrado hoje
                    </p>
                  </div>
                  <div className="metric-bar">
                    <span style={{ width: `${progress}%` }} />
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </section>

      <Card className="app-surface rounded-2xl py-4">
        <CardHeader>
          <CardTitle className="display-serif text-xl">Novo Habito</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 md:flex-row">
          <Input
            id="new-habit-input"
            placeholder="Nome do habito"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="border-border/80 bg-card/60"
          />
          <Input
            type="number"
            placeholder="Meta"
            value={goal}
            onChange={(event) => setGoal(event.target.value)}
            className="border-border/80 bg-card/60 md:w-36"
          />
          <Button
            onClick={() => {
              createHabit.mutate(
                {
                  name,
                  type: "number",
                  goal: Number(goal),
                  active: true,
                },
                {
                  onSuccess: () => {
                    setName("");
                    setGoal("1");
                  },
                },
              );
            }}
            disabled={!name || createHabit.isPending}
            className="rounded-lg border border-primary/30 bg-primary/85 px-4 text-primary-foreground hover:bg-primary"
          >
            + Novo habito
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
