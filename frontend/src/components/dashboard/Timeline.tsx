"use client";

import { motion } from "framer-motion";
import type { GrowthTimelineItem } from "@/types";
import { cn } from "@/utils/cn";

interface TimelineProps {
  items: GrowthTimelineItem[];
  className?: string;
}

export function Timeline({ items, className }: TimelineProps) {
  if (!items.length) {
    return (
      <p className="text-sm text-[var(--muted)]">
        Your growth timeline will appear after your first analysis.
      </p>
    );
  }

  return (
    <ol className={cn("relative space-y-5 border-l border-[var(--border)] pl-5", className)}>
      {items.map((item, index) => {
        const date =
          item.date ||
          (item.created_at
            ? new Date(item.created_at).toLocaleDateString()
            : `Step ${index + 1}`);
        return (
          <motion.li
            key={item.id ?? `${date}-${index}`}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="relative"
          >
            <span className="absolute -left-[1.6rem] top-1.5 h-2.5 w-2.5 rounded-full bg-[var(--accent)] shadow-[0_0_10px_var(--accent-glow)]" />
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-medium text-[var(--foreground)]">
                {item.title || "Growth checkpoint"}
              </p>
              <time className="text-xs text-[var(--muted)]">{date}</time>
            </div>
            {item.description ? (
              <p className="mt-1 text-sm text-[var(--muted)]">{item.description}</p>
            ) : null}
            {typeof item.growth_score === "number" ? (
              <p className="mt-1 text-xs text-[var(--accent)]">
                Score {Math.round(item.growth_score)}
              </p>
            ) : null}
          </motion.li>
        );
      })}
    </ol>
  );
}
