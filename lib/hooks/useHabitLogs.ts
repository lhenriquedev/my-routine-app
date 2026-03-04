"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { HabitLog, UpsertHabitLog } from "@/lib/types";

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

async function fetchHabitLogs(date: string) {
  return request<HabitLog[]>(`/api/habit-logs?date=${date}`);
}

async function upsertHabitLog(payload: UpsertHabitLog) {
  return request<HabitLog>("/api/habit-logs", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export function useHabitLogs(date: string) {
  return useQuery({
    queryKey: ["habit-logs", date],
    queryFn: () => fetchHabitLogs(date),
  });
}

export function useUpsertHabitLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: upsertHabitLog,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["habit-logs"] });
      queryClient.setQueryData(["habit-logs", data.date], (previous: HabitLog[] = []) => {
        const withoutCurrent = previous.filter(
          (item) => item.habit_id !== data.habit_id,
        );
        return [...withoutCurrent, data];
      });
    },
  });
}
