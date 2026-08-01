"use client";

import type { LucideIcon } from "lucide-react";
import { GlassCard } from "@/components/common/GlassCard";
import { cn } from "@/utils/cn";

interface MetricCardProps {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  hint?: string;
  accent?: "accent" | "highlight" | "default";
  className?: string;
}

export function MetricCard({
  label,
  value,
  icon: Icon,
  hint,
  accent = "default",
  className,
}: MetricCardProps) {
  const valueColor =
    accent === "accent"
      ? "text-[var(--accent)]"
      : accent === "highlight"
        ? "text-[var(--highlight)]"
        : "text-[var(--foreground)]";

  return (
    <GlassCard className={cn("min-w-0", className)} hover>
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs uppercase tracking-wider text-[var(--muted)]">{label}</p>
        {Icon ? <Icon className="h-4 w-4 text-[var(--muted)]" /> : null}
      </div>
      <p className={cn("mt-2 font-display text-3xl font-semibold tabular-nums", valueColor)}>
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-[var(--muted)]">{hint}</p> : null}
    </GlassCard>
  );
}
