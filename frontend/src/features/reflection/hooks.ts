"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { reflectionApi } from "@/services/api";
import type { ReflectionInput } from "@/types";

export function useSubmitReflection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ReflectionInput) => reflectionApi.submit(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      void queryClient.invalidateQueries({ queryKey: ["growth-timeline"] });
    },
  });
}
