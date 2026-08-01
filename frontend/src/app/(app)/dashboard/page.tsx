"use client";

import Link from "next/link";
import {
  Flame, Target, ArrowRight,
  TrendingUp, BookOpen, Headphones, PlayCircle,
  FileText, FolderOpen, Users, ChevronRight,
  Sparkles, MoreHorizontal,
  CheckCircle2,
} from "lucide-react";
import { motion } from "framer-motion";
import { SkeletonBlock } from "@/components/common/LoadingSkeleton";
import { useDashboard } from "@/features/analytics/hooks";
import { pageTransition } from "@/animations/variants";
import { useAuthStore } from "@/store/auth";
import { cn } from "@/utils/cn";
import type { RecommendationItem } from "@/types";

const IDENTITY_ITEMS = [
  { label: "Goals", value: "5 active", color: "#8b5cf6" },
  { label: "Habits", value: "7 tracking", color: "#a78bfa" },
  { label: "Skills", value: "12 developing", color: "#7c3aed" },
  { label: "Interests", value: "8 explored", color: "#c4b5fd" },
  { label: "Learning Style", value: "Visual · Practical", color: "#8b5cf6" },
];

const CATEGORY_ITEMS = [
  { icon: BookOpen, label: "Courses", color: "#8b5cf6" },
  { icon: BookOpen, label: "Books", color: "#a78bfa" },
  { icon: Headphones, label: "Podcasts", color: "#7c3aed" },
  { icon: PlayCircle, label: "Videos", color: "#c4b5fd" },
  { icon: FileText, label: "Articles", color: "#8b5cf6" },
  { icon: FolderOpen, label: "Projects", color: "#a78bfa" },
  { icon: Users, label: "Communities", color: "#7c3aed" },
  { icon: MoreHorizontal, label: "More", color: "#muted" },
];

const PLAN_ITEMS = [
  { time: "9:00 AM", title: "AI Course – Module 3", type: "Deep Work Session", done: true },
  { time: "11:30 AM", title: "Build your AI SaaS idea", type: "Project Development", done: false },
  { time: "2:00 PM", title: "Atomic Habits – 20 pages", type: "Read & Learn", done: false },
  { time: "6:00 PM", title: "45 min strength training", type: "Workout", done: false },
  { time: "9:30 PM", title: "Daily journal & gratitude", type: "Reflection", done: false },
];

const STREAK_DAYS = ["M", "T", "W", "T", "F", "S", "S"];
const STREAK_DONE = [true, true, true, true, true, true, false];

const UPCOMING = [
  { title: "Google Summer of Code 2024", sub: "Open Source Mentorship Program", badge: "High Match", badgeColor: "#8b5cf6", match: "90%" },
  { title: "AI Meetup in Pune", sub: "Networking · Learn · Build", badge: "Good Match", badgeColor: "#a78bfa", match: "80%" },
];

function GrowthRingMini({ value }: { value: number }) {
  const r = 38;
  const circ = 2 * Math.PI * r;
  const offset = circ - (value / 100) * circ;
  return (
    <div className="relative h-24 w-24 flex-shrink-0">
      <svg className="h-full w-full -rotate-90" viewBox="0 0 88 88">
        <circle cx="44" cy="44" r={r} strokeWidth="7" fill="none" stroke="rgba(139,92,246,0.15)" />
        <circle cx="44" cy="44" r={r} strokeWidth="7" fill="none"
          stroke="url(#growthGrad)" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1s ease" }} />
        <defs>
          <linearGradient id="growthGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7c3aed" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-xl font-bold text-[var(--foreground)]">{value}</span>
        <span className="text-[9px] text-[var(--muted)]">/100</span>
      </div>
    </div>
  );
}

function RecommendCard({ item }: { item: RecommendationItem; index?: number }) {
  const typeColors: Record<string, string> = {
    course: "#8b5cf6", book: "#a78bfa", podcast: "#7c3aed", hackathon: "#fbbf24", opportunity: "#c4b5fd",
  };
  const type = (item.content_type ?? "course") as string;
  const color = typeColors[type] ?? "#8b5cf6";
  return (
    <div className="flex-shrink-0 w-48 rounded-2xl overflow-hidden flex flex-col"
      style={{ background: "rgba(13,13,32,0.7)", border: "1px solid rgba(139,92,246,0.15)" }}>
      {/* Thumbnail */}
      <div className="h-28 relative flex items-center justify-center"
        style={{ background: `linear-gradient(135deg, ${color}22, ${color}44)` }}>
        <div className="h-12 w-12 rounded-xl flex items-center justify-center"
          style={{ background: `${color}33`, border: `1px solid ${color}44` }}>
          <Sparkles className="h-6 w-6" style={{ color }} />
        </div>
        <span className="absolute top-2 left-2 text-[9px] font-semibold px-2 py-0.5 rounded-full capitalize"
          style={{ background: `${color}33`, color }}>
          {type}
        </span>
        <span className="absolute top-2 right-2 text-[9px] font-semibold px-2 py-0.5 rounded-full"
          style={{ background: "rgba(52,211,153,0.2)", color: "#34d399" }}>
          {item.match_score !== undefined ? `${Math.round(item.match_score * 100)}% Match` : "New"}
        </span>
      </div>
      <div className="p-3 flex flex-col gap-1 flex-1">
        <p className="text-xs font-semibold text-[var(--foreground)] leading-tight line-clamp-2">{item.title}</p>
        {item.author && <p className="text-[10px] text-[var(--muted)]">By {item.author}</p>}
        {item.summary && <p className="text-[10px] text-[var(--muted)] leading-relaxed line-clamp-2">{item.summary}</p>}
        <div className="flex flex-wrap gap-1 mt-auto pt-1">
          {(item.tags ?? []).slice(0, 2).map((tag: string) => (
            <span key={tag} className="text-[9px] px-1.5 py-0.5 rounded-full"
              style={{ background: "rgba(139,92,246,0.1)", color: "var(--accent-secondary)" }}>
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function ContinueCard({ title, sub, progress, icon }: { title: string; sub: string; progress: number; icon?: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl p-3"
      style={{ background: "rgba(13,13,32,0.5)", border: "1px solid rgba(139,92,246,0.12)" }}>
      <div className="h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0 text-base"
        style={{ background: "rgba(139,92,246,0.15)" }}>
        {icon ?? "📚"}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-[var(--foreground)] truncate">{title}</p>
        <p className="text-[10px] text-[var(--muted)] mb-2">{sub}</p>
        <div className="progress-bar">
          <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
        </div>
        <p className="text-[9px] text-[var(--muted)] mt-1">{progress}%</p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data, isLoading } = useDashboard();
  const user = useAuthStore((s) => s.user);

  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const firstName = user?.full_name?.split(" ")[0] ?? "there";
  const growthScore = data?.growth_score ?? 82;
  const recommendations = ((data?.recommendations ?? []) as RecommendationItem[]).slice(0, 5);

  return (
    <motion.div
      className="flex gap-5 min-h-0"
      initial={pageTransition.initial}
      animate={pageTransition.animate}
      transition={pageTransition.transition}>
      {/* ── Center column ── */}
      <div className="flex-1 min-w-0 space-y-5">
        {/* Greeting + Growth Score */}
        <div className="flex items-start gap-4 rounded-2xl p-5"
          style={{ background: "rgba(13,13,32,0.55)", border: "1px solid rgba(139,92,246,0.15)" }}>
          <div className="flex-1 min-w-0">
            <h1 className="font-display text-xl font-bold mb-0.5">
              {greet}, <span style={{ color: "var(--accent)" }}>{firstName}!</span> 👋
            </h1>
            <p className="text-sm text-[var(--muted)]">Here&apos;s what&apos;s happening in your growth journey today.</p>
          </div>
          <div className="flex items-center gap-4 flex-shrink-0">
            <div className="text-right">
              <p className="text-[10px] font-semibold text-[var(--muted)] uppercase tracking-wide mb-1">Your Growth Score</p>
              <GrowthRingMini value={growthScore} />
            </div>
            <div className="hidden md:block text-sm text-[var(--muted)] max-w-[120px]">
              <p className="text-xs font-medium text-[var(--success)] mb-1">Keep going! 🎯</p>
              <p className="text-[10px] leading-relaxed">You&apos;re consistently moving towards your best self!</p>
            </div>
          </div>
        </div>

        {/* Evolving Identity */}
        <div className="rounded-2xl p-4" style={{ background: "rgba(13,13,32,0.55)", border: "1px solid rgba(139,92,246,0.15)" }}>
          <div className="flex items-center justify-between mb-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--muted)]">Your Evolving Identity</p>
            <button className="text-[10px] flex items-center gap-1" style={{ color: "var(--accent)" }}>
              View Identity Graph <ChevronRight className="h-3 w-3" />
            </button>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {IDENTITY_ITEMS.map((item) => (
              <div key={item.label} className="flex-shrink-0 flex flex-col items-center gap-1 rounded-xl p-3 min-w-[90px]"
                style={{ background: `${item.color}10`, border: `1px solid ${item.color}25` }}>
                <p className="text-[10px] font-medium" style={{ color: item.color }}>{item.label}</p>
                <p className="text-[10px] text-[var(--muted)] text-center leading-tight">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recommended For You */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[var(--accent)]" />
                <h2 className="text-sm font-semibold text-[var(--foreground)]">Recommended For You</h2>
              </div>
              <p className="text-[10px] text-[var(--muted)] ml-6">Curated by {`BlackSwan`} for maximum impact</p>
            </div>
            <Link href="/recommendations" className="text-[10px] flex items-center gap-1" style={{ color: "var(--accent)" }}>
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {isLoading ? (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {Array.from({ length: 4 }).map((_, i) => <SkeletonBlock key={i} className="h-52 w-48 flex-shrink-0 rounded-2xl" />)}
            </div>
          ) : (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {recommendations.length > 0 ? (
                recommendations.map((item, i) => <RecommendCard key={i} item={item} index={i} />)
              ) : (
                // Placeholder cards when no data
                [
                  { title: "AI & Product Management Course", sub: "By Google (Coursera)", type: "course", badge: "High Impact" },
                  { title: "Hack The North 2024", sub: "Major Hackathon", type: "hackathon", badge: "New Opportunity" },
                  { title: "Atomic Habits", sub: "By James Clear", type: "book", badge: "Book" },
                  { title: "The Tim Ferriss Show", sub: "#708: AI Tools, Learning", type: "podcast", badge: "Podcast" },
                ].map((p, i) => (
                  <div key={i} className="flex-shrink-0 w-48 rounded-2xl overflow-hidden"
                    style={{ background: "rgba(13,13,32,0.7)", border: "1px solid rgba(139,92,246,0.15)" }}>
                    <div className="h-28 flex items-center justify-center"
                      style={{ background: "linear-gradient(135deg, rgba(124,58,237,0.2), rgba(168,85,247,0.2))" }}>
                      <Sparkles className="h-10 w-10 text-[var(--accent-secondary)] opacity-60" />
                    </div>
                    <div className="p-3">
                      <span className="text-[9px] font-semibold px-2 py-0.5 rounded-full mb-2 inline-block"
                        style={{ background: "rgba(139,92,246,0.2)", color: "var(--accent-secondary)" }}>
                        {p.badge}
                      </span>
                      <p className="text-xs font-semibold text-[var(--foreground)] leading-tight">{p.title}</p>
                      <p className="text-[10px] text-[var(--muted)] mt-0.5">{p.sub}</p>
                      <p className="text-[9px] mt-2" style={{ color: "#34d399" }}>90%+ Match</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Continue Your Journey */}
        <div>
          <h2 className="text-sm font-semibold text-[var(--foreground)] mb-3">Continue Your Journey</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <ContinueCard title="Learn LangChain Basics" sub="Course · 6 lessons left" progress={66} icon="🧑‍💻" />
            <ContinueCard title="Morning Workout" sub="7 day streak 🔥" progress={100} icon="💪" />
            <ContinueCard title="Read 20 pages daily" sub="12/20 pages" progress={60} icon="📖" />
          </div>
        </div>

        {/* Explore by Category */}
        <div>
          <h2 className="text-sm font-semibold text-[var(--foreground)] mb-3">Explore by Category</h2>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {CATEGORY_ITEMS.map(({ icon: Icon, label, color }) => (
              <button key={label}
                className="flex flex-col items-center gap-1.5 p-3 rounded-xl transition-colors hover:bg-[var(--sidebar-hover)]"
                style={{ background: "rgba(13,13,32,0.5)", border: "1px solid rgba(139,92,246,0.1)" }}>
                <Icon className="h-5 w-5" style={{ color: color === "#muted" ? "var(--muted)" : color }} />
                <span className="text-[10px] text-[var(--muted)]">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right sidebar ── */}
      <div className="hidden xl:flex w-72 flex-shrink-0 flex-col gap-4">
        {/* Today's Plan */}
        <div className="rounded-2xl p-4" style={{ background: "rgba(13,13,32,0.65)", border: "1px solid rgba(139,92,246,0.15)" }}>
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-[var(--foreground)]">Today&apos;s Plan</p>
            <button className="text-[10px] flex items-center gap-1" style={{ color: "var(--accent)" }}>
              View full plan <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <p className="text-[10px] text-[var(--muted)] mb-3">{new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
          <div className="space-y-2.5">
            {PLAN_ITEMS.map((item) => (
              <div key={item.time} className="flex items-start gap-2.5">
                <div className={cn(
                  "h-5 w-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5",
                  item.done ? "bg-[var(--success)]" : "border border-[var(--glass-border)]"
                )}>
                  {item.done && <CheckCircle2 className="h-3 w-3 text-white" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] text-[var(--muted)]">{item.time}</p>
                  <p className="text-xs font-medium text-[var(--foreground)] truncate">{item.title}</p>
                  <p className="text-[9px] text-[var(--muted)]">{item.type}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Current Streak */}
        <div className="rounded-2xl p-4" style={{ background: "rgba(13,13,32,0.65)", border: "1px solid rgba(139,92,246,0.15)" }}>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-[var(--foreground)]">Current Streak</p>
            <Flame className="h-4 w-4 text-[#fbbf24]" />
          </div>
          <div className="flex items-center gap-2 mb-3">
            <p className="font-display text-3xl font-bold text-[var(--foreground)]">23</p>
            <p className="text-sm text-[var(--muted)]">days 🔥</p>
          </div>
          <p className="text-[10px] text-[var(--muted)] mb-2">Keep it up!</p>
          <div className="flex gap-1.5">
            {STREAK_DAYS.map((day, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <span className="text-[9px] text-[var(--muted)]">{day}</span>
                <div className={cn(
                  "h-5 w-5 rounded-full flex items-center justify-center",
                  STREAK_DONE[i] ? "bg-[var(--accent)]" : "border border-[var(--glass-border)]"
                )}>
                  {STREAK_DONE[i] && <CheckCircle2 className="h-3 w-3 text-white" />}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Your Impact */}
        <div className="rounded-2xl p-4" style={{ background: "rgba(13,13,32,0.65)", border: "1px solid rgba(139,92,246,0.15)" }}>
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-[var(--foreground)]">Your Impact</p>
            <span className="text-[9px] text-[var(--muted)] px-2 py-0.5 rounded-full border border-[var(--glass-border)]">This Month</span>
          </div>
          <div className="grid grid-cols-3 gap-2 mb-3">
            {[
              { value: "12", label: "Resources\nConsumed" },
              { value: "8", label: "Opportunities\nExplored" },
              { value: "3", label: "New Skills\nAdded" },
            ].map((s) => (
              <div key={s.label} className="text-center rounded-xl p-2" style={{ background: "rgba(139,92,246,0.08)" }}>
                <p className="font-display text-lg font-bold text-[var(--accent)]">{s.value}</p>
                <p className="text-[9px] text-[var(--muted)] whitespace-pre-line leading-tight">{s.label}</p>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <TrendingUp className="h-3 w-3 text-[var(--success)]" />
            <span className="text-[10px] text-[var(--success)]">↑ 25% Growth vs last month</span>
          </div>
        </div>

        {/* Upcoming Opportunities */}
        <div className="rounded-2xl p-4" style={{ background: "rgba(13,13,32,0.65)", border: "1px solid rgba(139,92,246,0.15)" }}>
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-[var(--foreground)]">Upcoming Opportunities</p>
            <button className="text-[10px]" style={{ color: "var(--accent)" }}>View all</button>
          </div>
          <div className="space-y-3">
            {UPCOMING.map((u) => (
              <div key={u.title} className="flex items-start gap-2.5">
                <div className="h-8 w-8 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: `${u.badgeColor}20` }}>
                  <Target className="h-4 w-4" style={{ color: u.badgeColor }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-[var(--foreground)] leading-tight truncate">{u.title}</p>
                  <p className="text-[10px] text-[var(--muted)]">{u.sub}</p>
                </div>
                <span className="text-[9px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0"
                  style={{ background: `${u.badgeColor}20`, color: u.badgeColor }}>
                  {u.match}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
