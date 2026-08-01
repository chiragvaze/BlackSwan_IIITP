export interface Tokens {
  access_token: string;
  refresh_token: string;
  token_type?: string;
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  onboarding_completed: boolean;
  profile: UserProfile;
  created_at?: string | null;
}

export interface UserProfile {
  dream_career?: string;
  goals?: string[];
  interests?: string[];
  learning_style?: string;
  current_habits?: string[];
  weaknesses?: string[];
  strengths?: string[];
  daily_available_time_minutes?: number;
  motivation_level?: number;
  aspirations?: string[];
  personal_values?: string[];
  skills?: string[];
  personality?: string[];
  [key: string]: unknown;
}

export interface AuthResponse {
  user: User;
  tokens: Tokens;
}

export interface OnboardingPayload {
  dream_career: string;
  goals: string[];
  interests: string[];
  learning_style: string;
  current_habits: string[];
  weaknesses: string[];
  strengths: string[];
  daily_available_time_minutes: number;
  motivation_level: number;
  aspirations: string[];
  personal_values: string[];
  skills: string[];
  personality: string[];
}

export interface RecommendationItem {
  title: string;
  category?: string;
  description: string;
  why_this?: string;
  why_now?: string;
  expected_impact?: string;
  what_if_ignored?: string;
  next_action?: string;
  confidence_score?: number;
  novelty_score?: number;
  difficulty?: string;
  estimated_time?: string;
  deadline?: string;
  location?: string;
  priority?: string;
  tags?: string[];
  learning_outcome?: string;
  resource_type?: string;
  source: string;
  thumbnail?: string;

  // Legacy fields
  summary?: string;
  type?: string;
  content_type?: string;
  url?: string;
  duration?: string;
  why?: string;
  author?: string;
  impact_score?: number;
  relevance_score?: number;
  match_score?: number;
}

export interface RecommendationActionPayload {
  action: "like" | "dislike" | "bookmark" | "hide" | "complete";
  item: RecommendationItem;
  relevance_score?: number | null;
}

export interface PlanBlock {
  time_of_day?: "morning" | "afternoon" | "evening" | "reflection" | "unknown";
  start_time: string;
  end_time: string;
  activity: string;
  duration_minutes: number;
  resource_title?: string | null;
  notes?: string;
}

export interface DailyPlan {
  date: string;
  mission: string;
  blocks: PlanBlock[];
  total_minutes: number;
  rationale?: string;
}

export interface ReflectionInput {
  distracted_by?: string;
  proud_of?: string;
  learned?: string;
  improve_tomorrow?: string;
  mood?: string;
  notes?: string;
}

export interface ReflectionResult {
  distracted_by?: string;
  proud_of?: string;
  learned?: string;
  improve_tomorrow?: string;
  mood?: string;
  insights?: string;
  memory_updates?: Record<string, unknown>;
}

export interface IdentityRadarPoint {
  subject: string;
  value: number;
  fullMark?: number;
}

export interface GrowthTimelineItem {
  id?: string;
  date?: string;
  created_at?: string;
  title?: string;
  description?: string;
  growth_score?: number;
  mood?: string;
  type?: string;
  [key: string]: unknown;
}

export interface DashboardData {
  growth_score: number;
  mood: string;
  current_streak: number;
  today_mission: string;
  today_goal: string;
  identity?: Record<string, unknown> | null;
  behavior?: Record<string, unknown> | null;
  gap?: Record<string, unknown> | null;
  recommendations: RecommendationItem[] | Record<string, unknown>[];
  opportunities: RecommendationItem[] | Record<string, unknown>[];
  plan?: DailyPlan | Record<string, unknown> | null;
  recent_reflection?: ReflectionResult | Record<string, unknown> | null;
  identity_radar: Record<string, number> | IdentityRadarPoint[] | Record<string, unknown>;
  growth_timeline: GrowthTimelineItem[];
  stats?: Record<string, number>;
  ai_status: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  achievements?: Record<string, any>[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  future_predictions?: Record<string, any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  weekly_report?: Record<string, any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  agent_activity?: Record<string, any>[];
}

export interface ChatMessage {
  id?: string;
  role: "user" | "assistant" | "system";
  content: string;
  created_at?: string;
}

export interface AppSettings {
  theme?: "dark" | "light" | "system";
  notifications_enabled?: boolean;
  reduced_motion?: boolean;
  preferences?: Record<string, unknown>;
  user_id?: string;
  [key: string]: unknown;
}

export type AgentId =
  | "identity"
  | "behavior"
  | "gap"
  | "curator"
  | "planner"
  | "reflection";

export type AgentStatus = "idle" | "running" | "done" | "error";

export interface AgentNodeState {
  id: AgentId;
  status: AgentStatus;
  message?: string;
}
