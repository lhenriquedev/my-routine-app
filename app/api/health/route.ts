import { createServerClient } from "@/lib/supabase";
import type { HealthRecord } from "@/lib/types";
import { NextRequest, NextResponse } from "next/server";

type UpsertHealthRecord = Omit<HealthRecord, "id" | "user_id" | "created_at">;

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
      .from("health_records")
      .select("*")
      .eq("user_id", user.id)
      .eq("date", date)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: "Failed to fetch health record" },
        { status: 500 },
      );
    }

    return NextResponse.json(data);
  }

  const { data, error } = await supabase
    .from("health_records")
    .select("*")
    .eq("user_id", user.id)
    .order("date", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: "Failed to fetch health records" },
      { status: 500 },
    );
  }

  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  return upsertHealthRecord(request);
}

export async function PATCH(request: NextRequest) {
  return upsertHealthRecord(request);
}

async function upsertHealthRecord(request: NextRequest) {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = (await request.json()) as UpsertHealthRecord;
  const { data: existing, error: findError } = await supabase
    .from("health_records")
    .select("id")
    .eq("user_id", user.id)
    .eq("date", payload.date)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (findError) {
    return NextResponse.json(
      { error: "Failed to save health record" },
      { status: 500 },
    );
  }

  if (existing) {
    const { data, error } = await supabase
      .from("health_records")
      .update(payload)
      .eq("id", existing.id)
      .eq("user_id", user.id)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Failed to save health record" },
        { status: 500 },
      );
    }

    return NextResponse.json(data);
  }

  const { data, error } = await supabase
    .from("health_records")
    .insert({ ...payload, user_id: user.id })
    .select("*")
    .eq("user_id", user.id)
    .eq("date", payload.date)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  if (error) {
    return NextResponse.json(
      { error: "Failed to save health record" },
      { status: 500 },
    );
  }

  return NextResponse.json(data, { status: 201 });
}
