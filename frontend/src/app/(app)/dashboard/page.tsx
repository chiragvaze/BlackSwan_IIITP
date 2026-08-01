"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Flame, MessageCircle, Smile, Target } from "lucide-react";
import { motion } from "framer-motion";
import { AICard } from "@/components/common/AICard";
import { GrowthRing } from "@/components/common/GrowthRing";
import { SkeletonBlock } from "@/components/common/LoadingSkeleton";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { RecommendationCard } from "@/components/recommendations/RecommendationCard";
import { PlannerCard } from "@/components/planner/PlannerCard";
import { Button } from "@/components/ui/button";
import { useDashboard } from "@/features/analytics/hooks";
import type { DailyPlan, RecommendationItem } from "@/types";
import { pageTransition } from "@/animations/variants";

const IdentityRadar = dynamic(
  () => import("@/components/dashboard/IdentityRadar").then((m) => m.IdentityRadar),
  { loading: () => <SkeletonBlock className="h-72" />, ssr: false }
);
const Timeline = dynamic(
  () => import("@/components/dashboard/Timeline").then((m) => m.Timeline),
  { loading: () => <SkeletonBlock className="h-56" /> }
);
const AIControlCenter = dynamic(
  () => import("@/components/dashboard/AIControlCenter").then((m) => m.AIControlCenter),
  { loading: () => <SkeletonBlock className="h-80" /> }
);

export default function DashboardPage() {
  const { data, isLoading, isError, refetch } = useDashboard();

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonBlock key={i} className="h-48" />
        ))}
      </div>
    );
  }

  if (isError || !data) {
    return (
      <AICard title="Dashboard unavailable" subtitle="We couldn't load your OS state.">
        <Button onClick={() => void refetch()}>Retry</Button>
      </AICard>
    );
  }

  const recommendations = (data.recommendations ?? []) as RecommendationItem[];
  const plan = data.plan as DailyPlan | null | undefined;
  const reflection = data.recent_reflection as
    | { insights?: string; mood?: string; proud_of?: string }
    | null
    | undefined;

  return (
    <motion.div
      className="space-y-6"
      initial={pageTransition.initial}
      animate={pageTransition.animate}
      transition={pageTransition.transition}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl tracking-tight md:text-4xl">Command Center</h1>
          <p className="mt-1 text-[var(--muted)]">
            Identity alignment, daily mission, and agent activity in one view.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <AIControlCenter />
          <Button asChild variant="secondary">
            <Link href="/chat">
              <MessageCircle className="h-4 w-4" />
              Talk to Future Self
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Streak"
          value={`${data.current_streak ?? 0}d`}
          icon={Flame}
          accent="highlight"
          hint="Consecutive growth days"
        />
        <MetricCard
          label="Mood"
          value={data.mood || "neutral"}
          icon={Smile}
          hint="Latest emotional signal"
        />
        <MetricCard
          label="Mission"
          value="Live"
          icon={Target}
          accent="accent"
          hint={data.today_mission || "Awaiting analysis"}
        />
        <MetricCard
          label="AI Status"
          value={data.ai_status || "idle"}
          hint="Pipeline readiness"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <AICard
          title="Identity Alignment"
          subtitle="How close you are to your future self"
          className="lg:col-span-1"
        >
          <div className="flex justify-center py-2">
            <GrowthRing value={data.growth_score ?? 0} />
          </div>
          <p className="mt-2 text-center text-sm text-[var(--muted)]">
            {data.today_goal || "Run analysis to sharpen today's goal."}
          </p>
        </AICard>

        <AICard
          title="Growth Radar"
          subtitle="Multi-dimensional identity signals"
          className="lg:col-span-2"
        >
          <IdentityRadar data={data.identity_radar} />
        </AICard>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <AICard title="Daily Mission" subtitle={data.today_mission || "No mission yet"}>
          <PlannerCard plan={plan} />
        </AICard>

        <AICard
          title="Recommendations"
          subtitle="Curated for identity leverage"
          action={
            <Button asChild variant="ghost" size="sm">
              <Link href="/recommendations">View all</Link>
            </Button>
          }
        >
          <div className="space-y-3">
            {recommendations.slice(0, 2).map((item, i) => (
              <RecommendationCard key={`${item.title}-${i}`} item={item} />
            ))}
            {!recommendations.length ? (
              <p className="text-sm text-[var(--muted)]">
                No recommendations yet. Analyze your growth to generate them.
              </p>
            ) : null}
          </div>
        </AICard>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <AICard title="Reflection Summary" subtitle="Latest insight synthesis">
          {reflection ? (
            <div className="space-y-2 text-sm">
              {reflection.insights ? <p>{reflection.insights}</p> : null}
              {reflection.proud_of ? (
                <p className="text-[var(--muted)]">Proud of: {reflection.proud_of}</p>
              ) : null}
              {reflection.mood ? (
                <p className="text-[var(--accent)]">Mood: {reflection.mood}</p>
              ) : null}
            </div>
          ) : (
            <p className="text-sm text-[var(--muted)]">
              No reflection yet.{" "}
              <Link href="/reflection" className="text-[var(--accent)] hover:underline">
                Capture one
              </Link>
              .
            </p>
          )}
        </AICard>

        <AICard title="Growth Timeline" subtitle="Recent trajectory checkpoints">
          <Timeline items={(data.growth_timeline ?? []).slice(0, 6)} />
        </AICard>
      </div>

      <AICard title="Quick Actions" subtitle="Jump into the next high-leverage move">
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="secondary">
            <Link href="/planner">Open planner</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/reflection">Log reflection</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/recommendations">Browse learning</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/settings">Preferences</Link>
          </Button>
        </div>
      </AICard>
    </motion.div>
  );
}
