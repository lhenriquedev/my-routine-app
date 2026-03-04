"use client";

import ScaleInput from "@/components/routine/scale-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useDailyLog, useUpsertDailyLog } from "@/lib/hooks/useDailyLog";
import { useHealth, useUpsertHealthRecord } from "@/lib/hooks/useHealth";
import type { ScaleValue } from "@/lib/types";
import { getTodayISO } from "@/lib/utils/dates";
import { useState } from "react";

const WORKOUT_TYPES = ["Musculacao", "Cardio", "Funcional"];

export default function RoutinePage() {
  const today = getTodayISO();
  const dailyLogQuery = useDailyLog(today);
  const healthQuery = useHealth(today);
  const upsertDailyLog = useUpsertDailyLog();
  const upsertHealth = useUpsertHealthRecord();

  const [mood, setMood] = useState<ScaleValue | undefined>();
  const [energyLevel, setEnergyLevel] = useState<ScaleValue | undefined>();
  const [sleepQuality, setSleepQuality] = useState<ScaleValue | undefined>();
  const [sleepHours, setSleepHours] = useState("");
  const [notes, setNotes] = useState("");
  const [wentToGym, setWentToGym] = useState(false);
  const [workoutType, setWorkoutType] = useState("");

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 pb-6 md:px-6 md:pb-8">
      <Card className="app-surface rounded-2xl py-4">
        <CardHeader>
          <CardTitle className="display-serif text-2xl">Registro de Hoje</CardTitle>
          <CardDescription>{today} - acompanhe corpo e mente no mesmo painel</CardDescription>
        </CardHeader>
      </Card>

      <section className="grid gap-4 xl:grid-cols-2">
        <Card className="app-surface rounded-2xl py-4">
          <CardHeader className="flex flex-row items-center gap-3">
            <span className="grid size-11 place-content-center rounded-lg border border-primary/30 bg-primary/10 text-xl">🏋️</span>
            <div>
              <CardTitle className="display-serif text-xl">Saude Fisica</CardTitle>
              <CardDescription>Treino e disposicao corporal</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <label className="flex items-center justify-between rounded-lg border border-border/70 bg-card/55 px-3 py-2">
              <span className="text-sm">Academia</span>
              <Checkbox
                checked={wentToGym}
                onCheckedChange={(checked) => setWentToGym(Boolean(checked))}
              />
            </label>

            <Input
              value={workoutType}
              onChange={(event) => setWorkoutType(event.target.value)}
              placeholder={healthQuery.data?.workout_type ?? "Tipo de treino"}
              className="border-border/70 bg-card/60"
            />

            <div className="flex flex-wrap gap-2">
              {WORKOUT_TYPES.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`rounded-md border px-3 py-1.5 text-sm transition ${
                    workoutType === option
                      ? "border-primary/40 bg-primary/15 text-primary"
                      : "border-border/70 bg-card/55 text-muted-foreground hover:text-foreground"
                  }`}
                  onClick={() => setWorkoutType(option)}
                >
                  {option}
                </button>
              ))}
            </div>

            <Button
              onClick={() => {
                upsertHealth.mutate({
                  date: today,
                  went_to_gym: wentToGym,
                  workout_type: workoutType || undefined,
                });
              }}
              disabled={upsertHealth.isPending}
              className="rounded-lg border border-primary/30 bg-primary/85 px-4 text-primary-foreground hover:bg-primary"
            >
              Salvar bloco fisico
            </Button>
          </CardContent>
        </Card>

        <Card className="app-surface rounded-2xl py-4">
          <CardHeader className="flex flex-row items-center gap-3">
            <span className="grid size-11 place-content-center rounded-lg border border-amber-300/30 bg-amber-300/10 text-xl">😴</span>
            <div>
              <CardTitle className="display-serif text-xl">Sono e Energia</CardTitle>
              <CardDescription>Qualidade e reserva de foco</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <ScaleInput label="Qualidade" value={sleepQuality} onChange={setSleepQuality} />
            <ScaleInput label="Energia" value={energyLevel} onChange={setEnergyLevel} />

            <div className="flex items-center gap-2 rounded-lg border border-border/70 bg-card/60 p-2">
              <Badge className="rounded-md bg-muted/80 px-3 text-muted-foreground">Horas dormidas</Badge>
              <Input
                type="number"
                step="0.5"
                value={sleepHours}
                onChange={(event) => setSleepHours(event.target.value)}
                placeholder={
                  dailyLogQuery.data?.sleep_hours
                    ? `Atual ${dailyLogQuery.data.sleep_hours}`
                    : "Ex. 7.5"
                }
                className="h-8 border-none bg-transparent p-0 text-right text-base"
              />
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Card className="app-surface rounded-2xl py-4">
          <CardHeader className="flex flex-row items-center gap-3">
            <span className="grid size-11 place-content-center rounded-lg border border-primary/30 bg-primary/10 text-xl">🧠</span>
            <div>
              <CardTitle className="display-serif text-xl">Saude Mental</CardTitle>
              <CardDescription>Humor, ansiedade e observacoes</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <ScaleInput label="Humor" value={mood} onChange={setMood} />
            <Textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder={dailyLogQuery.data?.notes ?? "Me senti bem hoje, pouca ansiedade..."}
              className="min-h-28 border-border/70 bg-card/60 italic"
            />
          </CardContent>
        </Card>

        <Card className="app-surface rounded-2xl py-4">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="display-serif text-xl">Resumo do Registro</CardTitle>
              <CardDescription>Consolida corpo e mente no mesmo envio</CardDescription>
            </div>
            <Badge className="rounded-full bg-primary/15 px-3 text-primary">{today}</Badge>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>Humor: {mood ?? dailyLogQuery.data?.mood ?? "-"} / Energia: {energyLevel ?? dailyLogQuery.data?.energy_level ?? "-"}</p>
            <p>
              Sono: {sleepHours || dailyLogQuery.data?.sleep_hours || "-"}h / Qualidade: {sleepQuality ?? dailyLogQuery.data?.sleep_quality ?? "-"}
            </p>
            <p>Treino: {wentToGym ? "Realizado" : "Nao registrado"}</p>

            <Button
              onClick={() => {
                upsertDailyLog.mutate({
                  date: today,
                  mood,
                  energy_level: energyLevel,
                  sleep_quality: sleepQuality,
                  sleep_hours: sleepHours ? Number(sleepHours) : undefined,
                  notes,
                });
              }}
              disabled={upsertDailyLog.isPending}
              className="mt-3 w-full rounded-lg border border-primary/30 bg-primary/85 font-semibold text-primary-foreground hover:bg-primary"
            >
              Salvar bloco mental/sono
            </Button>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
