"use client";

import { useQuery } from "@tanstack/react-query";
import { recommendationsApi } from "@/services/api";
import type { RecommendationItem } from "@/types";

export function useTodayRecommendations() {
  return useQuery({
    queryKey: ["recommendations", "today"],
    queryFn: async () => {
      const data = await recommendationsApi.today();
      const items = (data.items ??
        (Array.isArray(data) ? data : [])) as RecommendationItem[];
      return items;
    },
  });
}

export function useRecommendationHistory() {
  return useQuery({
    queryKey: ["recommendations", "history"],
    queryFn: async () => {
      const data = await recommendationsApi.history();
      return data.items ?? [];
    },
  });
}
