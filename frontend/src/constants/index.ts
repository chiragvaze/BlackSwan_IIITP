export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME ?? "FutureSelf OS";
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export const AGENTS = [
  { id: "identity", label: "Identity", description: "Maps your future self" },
  { id: "behavior", label: "Behavior", description: "Scores daily patterns" },
  { id: "gap", label: "Gap", description: "Finds growth opportunities" },
  { id: "curator", label: "Curator", description: "Picks learning resources" },
  { id: "planner", label: "Planner", description: "Builds your day" },
  { id: "reflection", label: "Reflection", description: "Extracts insights" },
] as const;

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: "LayoutDashboard" },
  { href: "/recommendations", label: "Learn", icon: "Sparkles" },
  { href: "/planner", label: "Planner", icon: "Calendar" },
  { href: "/reflection", label: "Reflect", icon: "BookOpen" },
  { href: "/chat", label: "Future Self", icon: "MessageCircle" },
  { href: "/profile", label: "Profile", icon: "User" },
  { href: "/settings", label: "Settings", icon: "Settings" },
] as const;

export const LEARNING_STYLES = [
  { value: "project_based", label: "Project-based" },
  { value: "visual", label: "Visual" },
  { value: "reading", label: "Reading" },
  { value: "auditory", label: "Auditory" },
  { value: "hands_on", label: "Hands-on" },
] as const;

export const SUGGESTED_CHAT_REPLIES = [
  "What should I focus on today?",
  "How aligned am I with my future self?",
  "Help me overcome my biggest weakness",
  "Design a 2-hour deep work block",
];
