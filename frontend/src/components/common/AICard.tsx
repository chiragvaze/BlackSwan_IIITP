"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/utils/cn";
import { GlassCard } from "./GlassCard";

interface AICardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  action?: React.ReactNode;
}

export function AICard({ title, subtitle, children, className, action }: AICardProps) {
  const reduce = useReducedMotion();

  return (
    <GlassCard className={cn("relative", className)} hover>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <motion.span
              className="inline-block h-2 w-2 rounded-full bg-[var(--accent)]"
              animate={reduce ? undefined : { opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            />
            <h3 className="font-display text-lg tracking-tight text-[var(--foreground)]">
              {title}
            </h3>
          </div>
          {subtitle ? (
            <p className="text-sm text-[var(--muted)]">{subtitle}</p>
          ) : null}
        </div>
        {action}
      </div>
      {children}
    </GlassCard>
  );
}
