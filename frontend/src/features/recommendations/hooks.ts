"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { recommendationsApi } from "@/services/api";
import type { RecommendationActionPayload, RecommendationItem } from "@/types";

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

export function useRecommendationFeedback() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RecommendationActionPayload) => recommendationsApi.feedback(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["recommendations"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
