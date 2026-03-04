"use client";

import { useQuery } from "@tanstack/react-query";

interface InsightsResponse {
  period_days: number;
  correlation_gym_mood: {
    mood_with_gym: number | null;
    mood_without_gym: number | null;
    gym_days: number;
  };
}

async function fetchInsights() {
  const response = await fetch("/api/insights");

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as
      | { error?: string }
      | null;
    throw new Error(body?.error ?? "Request failed");
  }

  return (await response.json()) as InsightsResponse;
}

export function useInsights() {
  return useQuery({
    queryKey: ["insights"],
    queryFn: fetchInsights,
    staleTime: 1000 * 60 * 60,
  });
}
