"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { DailyLog, UpsertDailyLog } from "@/lib/types";

async function request<T>(input: RequestInfo, init?: RequestInit) {
  const response = await fetch(input, init);

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as
      | { error?: string }
      | null;
    throw new Error(body?.error ?? "Request failed");
  }

  return (await response.json()) as T;
}

async function fetchDailyLog(date: string) {
  return request<DailyLog | null>(`/api/daily-logs?date=${date}`);
}

async function upsertDailyLog(payload: UpsertDailyLog) {
  return request<DailyLog>("/api/daily-logs", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export function useDailyLog(date: string) {
  return useQuery({
    queryKey: ["daily-log", date],
    queryFn: () => fetchDailyLog(date),
  });
}

export function useUpsertDailyLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: upsertDailyLog,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["daily-log"] });
      queryClient.setQueryData(["daily-log", data.date], data);
    },
  });
}
