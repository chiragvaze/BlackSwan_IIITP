import { apiClient, apiStream } from "@/api/client";
import type {
  AppSettings,
  AuthResponse,
  ChatMessage,
  DashboardData,
  DailyPlan,
  GrowthTimelineItem,
  OnboardingPayload,
  RecommendationActionPayload,
  RecommendationItem,
  ReflectionInput,
  ReflectionResult,
  User,
} from "@/types";

export const authApi = {
  register: (data: { email: string; password: string; full_name: string }) =>
    apiClient<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: data,
      auth: false,
    }),
  login: (data: { email: string; password: string }) =>
    apiClient<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: data,
      auth: false,
    }),
  logout: (refresh_token?: string | null) =>
    apiClient<{ ok: boolean }>("/api/auth/logout", {
      method: "POST",
      body: { refresh_token },
    }),
};

export const profileApi = {
  get: () => apiClient<User>("/api/profile"),
  update: (data: Partial<{ full_name: string; profile: Record<string, unknown>; onboarding_completed: boolean }>) =>
    apiClient<User>("/api/profile", { method: "PUT", body: data }),
  onboarding: (data: OnboardingPayload) =>
    apiClient<User>("/api/onboarding", { method: "POST", body: data }),
};

export const dashboardApi = {
  get: () => apiClient<DashboardData>("/api/dashboard"),
};

export const recommendationsApi = {
  today: () =>
    apiClient<{ items?: RecommendationItem[]; [key: string]: unknown }>(
      "/api/recommendations/today"
    ),
  history: () =>
    apiClient<{ items: unknown[] }>("/api/recommendations/history"),
  feedback: (data: RecommendationActionPayload) =>
    apiClient<{ user: User; entry: Record<string, unknown> }>(
      "/api/recommendations/feedback",
      {
        method: "POST",
        body: data,
      }
    ),
};

export const plannerApi = {
  today: () =>
    apiClient<{ plan: DailyPlan | null; [key: string]: unknown }>(
      "/api/planner/today"
    ),
};

export const reflectionApi = {
  submit: (data: ReflectionInput) =>
    apiClient<ReflectionResult>("/api/reflection", {
      method: "POST",
      body: data,
    }),
};

export const chatApi = {
  history: () =>
    apiClient<{ messages: ChatMessage[] }>("/api/chat/history"),
  send: (message: string) =>
    apiStream("/api/chat", { method: "POST", body: { message } }),
};

export const settingsApi = {
  get: () => apiClient<AppSettings>("/api/settings"),
  update: (data: Partial<AppSettings>) =>
    apiClient<AppSettings>("/api/settings", { method: "PUT", body: data }),
};

export const growthApi = {
  timeline: () =>
    apiClient<{ items: GrowthTimelineItem[] }>("/api/growth-timeline"),
};

export const agentsApi = {
  pipeline: (body: Record<string, unknown> = {}) =>
    apiClient<Record<string, unknown>>("/api/agents/pipeline", {
      method: "POST",
      body,
    }),
  pipelineStream: (body: Record<string, unknown> = {}) =>
    apiStream("/api/agents/pipeline/stream", {
      method: "POST",
      body,
      headers: { Accept: "text/event-stream" },
    }),
};
