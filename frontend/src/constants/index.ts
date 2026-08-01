export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME ?? "BlackSwan";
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
  { href: "/dashboard", label: "Home", icon: "Home" },
  { href: "/discover", label: "Discover", icon: "Compass" },
  { href: "/recommendations", label: "Recommendations", icon: "Sparkles" },
  { href: "/opportunities", label: "Opportunities", icon: "Rocket", badge: "New" },
  { href: "/learn", label: "Learn", icon: "BookOpen" },
  { href: "/planner", label: "Tasks & Habits", icon: "CheckSquare" },
  { href: "/projects", label: "Projects", icon: "FolderOpen" },
  { href: "/communities", label: "Communities", icon: "Users" },
  { href: "/mentors", label: "Mentors", icon: "UserCheck" },
  { href: "/reflection", label: "Reflections", icon: "PenLine" },
  { href: "/bookmarks", label: "Bookmarks", icon: "Bookmark" },
  { href: "/analytics", label: "Analytics", icon: "BarChart2" },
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

export const FEATURE_CARDS = [
  {
    icon: "Brain",
    title: "Deep Identity Understanding",
    description: "AI agents that learn your evolving identity, goals, and aspirations.",
    color: "#8b5cf6",
  },
  {
    icon: "Zap",
    title: "Black Swan Discovery",
    description: "Find unexpected opportunities tailored for your future.",
    color: "#7c3aed",
  },
  {
    icon: "TrendingUp",
    title: "Personal Growth OS",
    description: "Track progress, build habits, and become your best self.",
    color: "#a78bfa",
  },
  {
    icon: "Users",
    title: "Communities & Mentors",
    description: "Connect with like-minded people and top mentors.",
    color: "#c4b5fd",
  },
] as const;

export const STATS = [
  { value: "10K+", label: "Active Users" },
  { value: "50K+", label: "Opportunities Discovered" },
  { value: "1M+", label: "Resources Curated" },
  { value: "98%", label: "User Satisfaction" },
] as const;
