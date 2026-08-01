"use client";

import type { PlanBlock, DailyPlan } from "@/types";
import { GlassCard } from "@/components/common/GlassCard";
import { cn } from "@/utils/cn";

interface PlannerCardProps {
  plan: DailyPlan | null | undefined;
  className?: string;
}

export function PlannerCard({ plan, className }: PlannerCardProps) {
  if (!plan) {
    return (
      <GlassCard className={className}>
        <p className="text-sm text-[var(--muted)]">
          No plan for today yet. Run Analyze My Growth to generate one.
        </p>
      </GlassCard>
    );
  }

  const blocks: PlanBlock[] = plan.blocks ?? [];

  return (
    <GlassCard className={cn("space-y-4", className)}>
      <div>
        <p className="text-xs uppercase tracking-wider text-[var(--highlight)]">
          Today&apos;s mission
        </p>
        <h3 className="mt-1 font-display text-xl">{plan.mission}</h3>
        {plan.rationale ? (
          <p className="mt-2 text-sm text-[var(--muted)]">{plan.rationale}</p>
        ) : null}
      </div>
      <ul className="space-y-3">
        {blocks.map((block, i) => (
          <li
            key={`${block.start_time}-${i}`}
            className="rounded-xl border border-[var(--border)] bg-[var(--input)]/60 p-3"
          >
            <div className="flex items-center justify-between gap-2 text-xs text-[var(--accent)]">
              <span>
                {block.start_time} – {block.end_time}
              </span>
              <span>{block.duration_minutes}m</span>
            </div>
            <p className="mt-1 font-medium">{block.activity}</p>
            {block.resource_title ? (
              <p className="mt-1 text-xs text-[var(--muted)]">{block.resource_title}</p>
            ) : null}
            {block.notes ? (
              <p className="mt-1 text-xs text-[var(--muted)]">{block.notes}</p>
            ) : null}
          </li>
        ))}
      </ul>
      <p className="text-xs text-[var(--muted)]">
        Total focus: {plan.total_minutes || blocks.reduce((s, b) => s + b.duration_minutes, 0)} min
      </p>
    </GlassCard>
  );
}
