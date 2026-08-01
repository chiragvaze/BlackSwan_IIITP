"use client";

import { useQuery } from "@tanstack/react-query";
import { dashboardApi } from "@/services/api";

export function useDashboard() {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: () => dashboardApi.get(),
  });
}
