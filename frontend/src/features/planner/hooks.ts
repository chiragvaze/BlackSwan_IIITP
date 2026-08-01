"use client";

import { useQuery } from "@tanstack/react-query";
import { plannerApi } from "@/services/api";
import type { DailyPlan } from "@/types";

export function useTodayPlan() {
  return useQuery({
    queryKey: ["planner", "today"],
    queryFn: async () => {
      const data = await plannerApi.today();
      return (data.plan ?? (data as unknown as DailyPlan)) as DailyPlan | null;
    },
  });
}
