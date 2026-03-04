import { createServerClient } from "@/lib/supabase";
import type { UpsertHabitLog } from "@/lib/types";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const date = request.nextUrl.searchParams.get("date");
  let query = supabase
    .from("habit_logs")
    .select("*")
    .eq("user_id", user.id)
    .order("date", { ascending: false });

  if (date) {
    query = query.eq("date", date);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json(
      { error: "Failed to fetch habit logs" },
      { status: 500 },
    );
  }

  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = (await request.json()) as UpsertHabitLog;
  const { data, error } = await supabase
    .from("habit_logs")
    .upsert({ ...payload, user_id: user.id }, { onConflict: "habit_id,date" })
    .select("*")
    .eq("user_id", user.id)
    .eq("habit_id", payload.habit_id)
    .eq("date", payload.date)
    .single();

  if (error) {
    return NextResponse.json({ error: "Failed to save habit log" }, { status: 500 });
  }

  return NextResponse.json(data);
}
