"use client";

import React, { useState, useEffect } from "react";
import {
  Flame, Target, Sparkles, CheckCircle2, Play, RefreshCw
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { agentsApi } from "@/services/api";
import { useDashboard } from "@/features/analytics/hooks";
import { pageTransition } from "@/animations/variants";
import { useAuthStore } from "@/store/auth";
import { cn } from "@/utils/cn";
import type { RecommendationItem, PlanBlock } from "@/types";

// Import new components
import { AgentProgress } from "@/components/dashboard/AgentProgress";
import { FutureSelfModal } from "@/components/dashboard/FutureSelfModal";
import { WeeklyReflection } from "@/components/dashboard/WeeklyReflection";
import { Achievements } from "@/components/dashboard/Achievements";
import { AIActivityPanel } from "@/components/dashboard/AIActivityPanel";
import { RecommendationModal } from "@/components/common/RecommendationModal";

const GrowthRingMini = React.memo(function GrowthRingMini({ value }: { value: number }) {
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
        <span className="font-display text-xl font-bold text-[var(--foreground)]">{Math.round(value)}</span>
        <span className="text-[9px] text-[var(--muted)]">/100</span>
      </div>
    </div>
  );
});

const RecommendCard = React.memo(function RecommendCard({ item, onClick }: { item: RecommendationItem; onClick: () => void }) {
  const typeColors: Record<string, string> = {
    course: "#8b5cf6", book: "#a78bfa", podcast: "#7c3aed", hackathon: "#fbbf24", opportunity: "#c4b5fd",
  };
  const type = (item.category || item.type || item.content_type || "course").toLowerCase();
  const color = typeColors[type] || "#8b5cf6";
  
  return (
    <button onClick={onClick} className="flex-shrink-0 w-48 rounded-2xl overflow-hidden flex flex-col text-left transition-transform hover:scale-[1.02]"
      style={{ background: "rgba(13,13,32,0.7)", border: "1px solid rgba(139,92,246,0.15)" }}>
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
          {item.confidence_score ? `${Math.round(item.confidence_score)}% Match` : "New"}
        </span>
      </div>
      <div className="p-3 flex flex-col gap-1 flex-1">
        <p className="text-xs font-semibold text-[var(--foreground)] leading-tight line-clamp-2">{item.title}</p>
        <p className="text-[10px] text-[var(--muted)] leading-relaxed line-clamp-2 mt-1">{item.description}</p>
        <div className="flex flex-wrap gap-1 mt-auto pt-2">
          {(item.tags || []).slice(0, 2).map((tag: string) => (
            <span key={tag} className="text-[9px] px-1.5 py-0.5 rounded-full"
              style={{ background: "rgba(139,92,246,0.1)", color: "var(--accent-secondary)" }}>
              {tag}
            </span>
          ))}
        </div>
      </div>
    </button>
  );
});

export default function DashboardPage() {
  const { data, isLoading } = useDashboard();
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();
  
  const [selectedRec, setSelectedRec] = useState<RecommendationItem | null>(null);
  const [showFutureSelf, setShowFutureSelf] = useState(false);
  const [presentationMode, setPresentationMode] = useState(false);
  const [isRunningPipeline, setIsRunningPipeline] = useState(false);

  const handleAnalyzeGrowth = async () => {
    setIsRunningPipeline(true);
    try {
      await agentsApi.pipeline({});
      await queryClient.invalidateQueries();
    } catch (err) {
      console.error("Pipeline failed", err);
    } finally {
      setIsRunningPipeline(false);
    }
  };

  // Presentation Mode toggle (Ctrl+Shift+P)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "p") {
        e.preventDefault();
        setPresentationMode((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const firstName = user?.full_name?.split(" ")[0] ?? "there";
  
  const growthScore = data?.growth_score ?? 0;
  const recommendations = ((data?.recommendations ?? []) as RecommendationItem[]).slice(0, 5);
  const opportunities = ((data?.opportunities ?? []) as RecommendationItem[]).slice(0, 5);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const planBlocks = ((data?.plan as any)?.blocks ?? []) as PlanBlock[];
  const streak = data?.current_streak ?? 0;
  const stats = data?.stats ?? { resources_completed: 0, opportunities_explored: 0, skills_learned: 0 };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const achievements = (data?.achievements ?? []) as any;
  const futurePredictions = data?.future_predictions ?? {};
  const weeklyReport = data?.weekly_report;
  const agentActivity = data?.agent_activity ?? [];
  
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const identity = (data?.identity as any) ?? {};
  const dynamicIdentityItems = [
    { label: "Goals", value: `${(identity.goals?.length || 0)} active`, color: "#8b5cf6" },
    { label: "Skills", value: `${(identity.skills?.length || 0)} developing`, color: "#a78bfa" },
    { label: "Interests", value: `${(identity.interests?.length || 0)} explored`, color: "#7c3aed" },
    { label: "Learning Style", value: identity.learning_style || "Adaptive", color: "#c4b5fd" },
  ];

  // Derive categories from recommendations
  const dynamicCategories = Array.from(new Set(recommendations.map(r => r.category || r.type || r.content_type || "Resource"))).map(cat => ({
    label: String(cat).charAt(0).toUpperCase() + String(cat).slice(1),
    icon: Sparkles,
    color: "#8b5cf6"
  }));
  if (dynamicCategories.length === 0) {
    dynamicCategories.push({ label: "Discover", icon: Target, color: "#8b5cf6" });
  }

  const STREAK_DAYS = ["M", "T", "W", "T", "F", "S", "S"];
  const STREAK_DONE = STREAK_DAYS.map((_, i) => i < Math.min(streak, 7));

  return (
    <motion.div
      className={cn("flex gap-5 min-h-0 transition-all duration-500", presentationMode && "scale-[1.02] transform-origin-top")}
      initial={pageTransition.initial}
      animate={pageTransition.animate}
      transition={pageTransition.transition}>
      
      {/* ── Center column ── */}
      <div className="flex-1 min-w-0 space-y-5 pb-10">
        
        {/* Presentation Mode Warning */}
        <AnimatePresence>
          {presentationMode && (
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="p-3 bg-[var(--accent)] text-white text-xs font-bold rounded-xl text-center shadow-lg">
              Presentation Mode Active (Press Ctrl+Shift+P to exit)
            </motion.div>
          )}
        </AnimatePresence>

        {/* Greeting + Growth Score */}
        <div className="flex items-start gap-4 rounded-2xl p-5"
          style={{ background: "rgba(13,13,32,0.55)", border: "1px solid rgba(139,92,246,0.15)" }}>
          <div className="flex-1 min-w-0 flex flex-col justify-between">
            <div>
              <h1 className="font-display text-xl font-bold mb-0.5">
                {greet}, <span style={{ color: "var(--accent)" }}>{firstName}!</span> 👋
              </h1>
              <p className="text-sm text-[var(--muted)]">Here&apos;s what&apos;s happening in your growth journey today.</p>
            </div>
            
            <button 
              onClick={handleAnalyzeGrowth} 
              disabled={isRunningPipeline || isLoading}
              className="mt-4 w-fit flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--accent)] hover:bg-[#7c3aed] text-white text-xs font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isRunningPipeline ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <Play className="h-4 w-4" />
              )}
              {isRunningPipeline ? "Analyzing Growth..." : "Analyze My Growth"}
            </button>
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

        {/* Loading State: Agent Progress */}
        {isLoading ? (
           <AgentProgress />
        ) : (
          <>
            {/* Weekly Reflection & Achievements */}
            {weeklyReport && <WeeklyReflection report={weeklyReport} />}
            {achievements.length > 0 && <Achievements achievements={achievements} />}

            {/* Black Swan Opportunities (Elevated) */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Flame className="h-4 w-4 text-[#fbbf24]" />
                    <h2 className="text-sm font-semibold text-[var(--foreground)]">Black Swan Opportunities</h2>
                    <span className="px-1.5 py-0.5 bg-red-500/20 text-red-400 text-[9px] font-bold uppercase rounded flex items-center gap-1">
                      <div className="h-1.5 w-1.5 bg-red-500 rounded-full animate-pulse" /> Live
                    </span>
                  </div>
                  <p className="text-[10px] text-[var(--muted)] ml-6">Real-world opportunities curated from the live internet</p>
                </div>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-2 px-1">
                {opportunities.length > 0 ? (
                  opportunities.map((item, i) => <RecommendCard key={i} item={item} onClick={() => setSelectedRec(item)} />)
                ) : (
                  <div className="p-4 rounded-xl border border-[rgba(139,92,246,0.2)] bg-[rgba(13,13,32,0.5)] w-full flex items-center justify-center">
                     <p className="text-xs text-[var(--muted)]">No live opportunities found right now. Check back later!</p>
                  </div>
                )}
              </div>
            </div>

            {/* Evolving Identity */}
            <div className="rounded-2xl p-4" style={{ background: "rgba(13,13,32,0.55)", border: "1px solid rgba(139,92,246,0.15)" }}>
              <div className="flex items-center justify-between mb-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--muted)]">Your Evolving Identity</p>
                <button onClick={() => setShowFutureSelf(true)} className="text-[10px] flex items-center gap-1 px-2 py-1 rounded bg-[rgba(139,92,246,0.1)] hover:bg-[rgba(139,92,246,0.2)] transition-colors" style={{ color: "var(--accent)" }}>
                  <Sparkles className="h-3 w-3" /> Meet Future Self
                </button>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-1">
                {dynamicIdentityItems.map((item) => (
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
                    <h2 className="text-sm font-semibold text-[var(--foreground)]">Curated For You</h2>
                  </div>
                  <p className="text-[10px] text-[var(--muted)] ml-6">AI-selected based on your growth gap</p>
                </div>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-2 px-1">
                {recommendations.length > 0 ? (
                  recommendations.map((item, i) => <RecommendCard key={i} item={item} onClick={() => setSelectedRec(item)} />)
                ) : (
                  <div className="p-8 text-center rounded-2xl border border-dashed border-[rgba(139,92,246,0.3)]">
                    <p className="text-xs text-[var(--muted)]">Tell BlackSwan about yourself to get personalized resources.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Explore by Category */}
            {recommendations.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold text-[var(--foreground)] mb-3">Explore Topics</h2>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {dynamicCategories.map(({ icon: Icon, label, color }) => (
                    <button key={label}
                      className="flex flex-col items-center gap-1.5 p-3 rounded-xl transition-colors hover:bg-[var(--sidebar-hover)]"
                      style={{ background: "rgba(13,13,32,0.5)", border: "1px solid rgba(139,92,246,0.1)" }}>
                      <Icon className="h-5 w-5" style={{ color }} />
                      <span className="text-[10px] text-[var(--muted)]">{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── Right sidebar ── */}
      <div className={cn("hidden xl:flex w-72 flex-shrink-0 flex-col gap-4", presentationMode && "opacity-20 hover:opacity-100 transition-opacity duration-300")}>
        
        {/* Agent Transparency */}
        {!isLoading && agentActivity.length > 0 && (
           <AIActivityPanel activity={agentActivity} />
        )}

        {/* Today's Plan */}
        <div className="rounded-2xl p-4" style={{ background: "rgba(13,13,32,0.65)", border: "1px solid rgba(139,92,246,0.15)" }}>
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-[var(--foreground)]">Today&apos;s Plan</p>
          </div>
          <p className="text-[10px] text-[var(--muted)] mb-3">{new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
          
          {isLoading ? (
            <div className="space-y-3">
              <div className="h-10 rounded-lg bg-[rgba(255,255,255,0.05)] animate-pulse" />
              <div className="h-10 rounded-lg bg-[rgba(255,255,255,0.05)] animate-pulse" />
            </div>
          ) : planBlocks.length > 0 ? (
            <div className="space-y-4">
              {planBlocks.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <div className={cn(
                    "h-5 w-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5",
                    "border border-[var(--accent)] text-[var(--accent)]"
                  )}>
                    <Target className="h-3 w-3" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-semibold text-[var(--accent)] uppercase">{item.time_of_day || "Scheduled"}</p>
                    <p className="text-[10px] text-[var(--muted)]">{item.start_time} - {item.end_time} ({item.duration_minutes}m)</p>
                    <p className="text-xs font-medium text-[var(--foreground)] leading-tight mt-0.5">{item.activity}</p>
                    {item.notes && <p className="text-[9px] text-[var(--muted)] mt-1">{item.notes}</p>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
             <p className="text-xs text-[var(--muted)]">No plan for today yet. Chat with the Planner agent.</p>
          )}
        </div>

        {/* Current Streak */}
        <div className="rounded-2xl p-4" style={{ background: "rgba(13,13,32,0.65)", border: "1px solid rgba(139,92,246,0.15)" }}>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-[var(--foreground)]">Current Streak</p>
            <Flame className="h-4 w-4 text-[#fbbf24]" />
          </div>
          <div className="flex items-center gap-2 mb-3">
            <p className="font-display text-3xl font-bold text-[var(--foreground)]">{streak}</p>
            <p className="text-sm text-[var(--muted)]">days 🔥</p>
          </div>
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
            <span className="text-[9px] text-[var(--muted)] px-2 py-0.5 rounded-full border border-[var(--glass-border)]">All Time</span>
          </div>
          <div className="grid grid-cols-3 gap-2 mb-3">
            {[
              { value: stats.resources_completed || "0", label: "Resources\nCompleted" },
              { value: stats.opportunities_explored || "0", label: "Items\nExplored" },
              { value: stats.skills_learned || "0", label: "Skills\nTracked" },
            ].map((s) => (
              <div key={s.label} className="text-center rounded-xl p-2" style={{ background: "rgba(139,92,246,0.08)" }}>
                <p className="font-display text-lg font-bold text-[var(--accent)]">{s.value}</p>
                <p className="text-[9px] text-[var(--muted)] whitespace-pre-line leading-tight">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {selectedRec && (
          <RecommendationModal item={selectedRec} onClose={() => setSelectedRec(null)} />
        )}
        {showFutureSelf && Object.keys(futurePredictions).length > 0 && (
          <FutureSelfModal predictions={futurePredictions} onClose={() => setShowFutureSelf(false)} />
        )}
      </AnimatePresence>

    </motion.div>
  );
}
