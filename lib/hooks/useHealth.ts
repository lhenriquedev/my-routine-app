"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { HealthRecord } from "@/lib/types";

type UpsertHealthRecord = Omit<HealthRecord, "id" | "user_id" | "created_at">;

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

async function fetchHealth(date: string) {
  return request<HealthRecord | null>(`/api/health?date=${date}`);
}

async function upsertHealth(payload: UpsertHealthRecord) {
  return request<HealthRecord>("/api/health", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export function useHealth(date: string) {
  return useQuery({
    queryKey: ["health", date],
    queryFn: () => fetchHealth(date),
  });
}

export function useUpsertHealthRecord() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: upsertHealth,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["health"] });
      queryClient.setQueryData(["health", data.date], data);
    },
  });
}
