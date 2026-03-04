import type { DailyLog, HealthRecord, HabitLog } from "@/lib/types";

export function calculateDayScore(
  dailyLog: DailyLog | null,
  healthRecord: HealthRecord | null,
  habitLogs: HabitLog[],
) {
  if (!dailyLog && !healthRecord && habitLogs.length === 0) {
    return 0;
  }

  const scoreParts: number[] = [];

  if (dailyLog?.mood) scoreParts.push((dailyLog.mood / 5) * 100);
  if (dailyLog?.energy_level) scoreParts.push((dailyLog.energy_level / 5) * 100);
  if (dailyLog?.sleep_quality) scoreParts.push((dailyLog.sleep_quality / 5) * 100);
  if (dailyLog?.diet_quality) scoreParts.push((dailyLog.diet_quality / 5) * 100);

  if (healthRecord) {
    scoreParts.push(healthRecord.went_to_gym ? 100 : 40);
  }

  if (habitLogs.length > 0) {
    const completedCount = habitLogs.filter((habitLog) => habitLog.completed).length;
    scoreParts.push((completedCount / habitLogs.length) * 100);
  }

  if (scoreParts.length === 0) {
    return 0;
  }

  const total = scoreParts.reduce((sum, value) => sum + value, 0);
  return Math.round(total / scoreParts.length);
}
