"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { profileApi } from "@/services/api";
import { useAuthStore } from "@/store/auth";
import type { OnboardingPayload } from "@/types";

export function useProfile() {
  return useQuery({
    queryKey: ["profile"],
    queryFn: () => profileApi.get(),
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((s) => s.setUser);

  return useMutation({
    mutationFn: profileApi.update,
    onSuccess: (user) => {
      setUser(user);
      queryClient.setQueryData(["profile"], user);
    },
  });
}

export function useOnboarding() {
  const setUser = useAuthStore((s) => s.setUser);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: OnboardingPayload) => profileApi.onboarding(payload),
    onSuccess: (user) => {
      setUser(user);
      queryClient.setQueryData(["profile"], user);
    },
  });
}
