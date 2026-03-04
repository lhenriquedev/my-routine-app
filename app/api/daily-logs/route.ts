import { createServerClient } from "@/lib/supabase";
import type { UpsertDailyLog } from "@/lib/types";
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

  if (date) {
    const { data, error } = await supabase
      .from("daily_logs")
      .select("*")
      .eq("user_id", user.id)
      .eq("date", date)
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: "Failed to fetch daily log" },
        { status: 500 },
      );
    }

    return NextResponse.json(data);
  }

  const { data, error } = await supabase
    .from("daily_logs")
    .select("*")
    .eq("user_id", user.id)
    .order("date", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: "Failed to fetch daily logs" },
      { status: 500 },
    );
  }

  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  return upsertDailyLog(request);
}

export async function PATCH(request: NextRequest) {
  return upsertDailyLog(request);
}

async function upsertDailyLog(request: NextRequest) {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = (await request.json()) as UpsertDailyLog;

  const { data, error } = await supabase
    .from("daily_logs")
    .upsert({ ...payload, user_id: user.id }, { onConflict: "user_id,date" })
    .select("*")
    .eq("user_id", user.id)
    .eq("date", payload.date)
    .single();

  if (error) {
    return NextResponse.json({ error: "Failed to save daily log" }, { status: 500 });
  }

  return NextResponse.json(data);
}
