import { createServerClient } from "@/lib/supabase";
import { format, subDays } from "date-fns";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const startDate = format(subDays(new Date(), 90), "yyyy-MM-dd");

  const [{ data: dailyLogs, error: dailyLogsError }, { data: healthRecords, error: healthError }] =
    await Promise.all([
      supabase
        .from("daily_logs")
        .select("date,mood,sleep_hours,energy_level")
        .eq("user_id", user.id)
        .gte("date", startDate),
      supabase
        .from("health_records")
        .select("date,went_to_gym")
        .eq("user_id", user.id)
        .gte("date", startDate),
    ]);

  if (dailyLogsError || healthError) {
    return NextResponse.json(
      { error: "Failed to fetch insights" },
      { status: 500 },
    );
  }

  const gymByDate = new Map(
    (healthRecords ?? []).map((record) => [record.date, record.went_to_gym]),
  );

  const moodWithGym: number[] = [];
  const moodWithoutGym: number[] = [];

  (dailyLogs ?? []).forEach((log) => {
    const gymDay = gymByDate.get(log.date);

    if (!log.mood || gymDay === undefined) {
      return;
    }

    if (gymDay) {
      moodWithGym.push(log.mood);
      return;
    }

    moodWithoutGym.push(log.mood);
  });

  const average = (values: number[]) => {
    if (values.length === 0) {
      return null;
    }

    const total = values.reduce((sum, value) => sum + value, 0);
    return Number((total / values.length).toFixed(2));
  };

  const insights = {
    period_days: 90,
    correlation_gym_mood: {
      mood_with_gym: average(moodWithGym),
      mood_without_gym: average(moodWithoutGym),
      gym_days: moodWithGym.length,
    },
  };

  return NextResponse.json(insights);
}
