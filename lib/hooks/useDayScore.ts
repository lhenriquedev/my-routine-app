import { useDailyLog } from "@/lib/hooks/useDailyLog";
import { useHabitLogs } from "@/lib/hooks/useHabitLogs";
import { useHealth } from "@/lib/hooks/useHealth";
import { calculateDayScore } from "@/lib/utils/scores";

export function useDayScore(date: string) {
  const dailyLog = useDailyLog(date);
  const health = useHealth(date);
  const habitLogs = useHabitLogs(date);

  const score = calculateDayScore(
    dailyLog.data ?? null,
    health.data ?? null,
    habitLogs.data ?? [],
  );

  return {
    score,
    isLoading: dailyLog.isLoading || health.isLoading || habitLogs.isLoading,
  };
}
