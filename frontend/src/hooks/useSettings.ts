"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { growthApi, settingsApi } from "@/services/api";
import type { AppSettings } from "@/types";

export function useGrowthTimeline() {
  return useQuery({
    queryKey: ["growth-timeline"],
    queryFn: async () => {
      const data = await growthApi.timeline();
      return data.items ?? [];
    },
  });
}

export function useSettings() {
  return useQuery({
    queryKey: ["settings"],
    queryFn: () => settingsApi.get(),
  });
}

export function useUpdateSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<AppSettings>) => settingsApi.update(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(["settings"], data);
    },
  });
}
