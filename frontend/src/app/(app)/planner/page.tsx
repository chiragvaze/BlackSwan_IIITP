"use client";

import { motion } from "framer-motion";
import { AICard } from "@/components/common/AICard";
import { SkeletonBlock } from "@/components/common/LoadingSkeleton";
import { PlannerCard } from "@/components/planner/PlannerCard";
import { useTodayPlan } from "@/features/planner/hooks";
import { pageTransition } from "@/animations/variants";

export default function PlannerPage() {
  const { data, isLoading, isError, refetch } = useTodayPlan();

  return (
    <motion.div
      className="mx-auto max-w-2xl space-y-6"
      initial={pageTransition.initial}
      animate={pageTransition.animate}
      transition={pageTransition.transition}
    >
      <div>
        <h1 className="font-display text-3xl tracking-tight">Daily Planner</h1>
        <p className="mt-1 text-[var(--muted)]">
          Time-blocked mission crafted by your Planner agent.
        </p>
      </div>

      {isLoading ? (
        <SkeletonBlock className="h-80" />
      ) : isError ? (
        <AICard title="Could not load plan">
          <button
            type="button"
            className="text-sm text-[var(--accent)]"
            onClick={() => void refetch()}
          >
            Retry
          </button>
        </AICard>
      ) : (
        <PlannerCard plan={data} />
      )}
    </motion.div>
  );
}
