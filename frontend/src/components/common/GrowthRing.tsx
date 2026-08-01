"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { cn } from "@/utils/cn";

interface GrowthRingProps {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  className?: string;
}

export function GrowthRing({
  value,
  max = 100,
  size = 140,
  strokeWidth = 10,
  label = "Growth",
  className,
}: GrowthRingProps) {
  const reduce = useReducedMotion();
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const [offset, setOffset] = useState(circumference);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (reduce) {
      setOffset(circumference - (pct / 100) * circumference);
      setDisplay(Math.round(value));
      return;
    }

    let frame = 0;
    const start = performance.now();
    const duration = 900;
    const fromOffset = circumference;
    const toOffset = circumference - (pct / 100) * circumference;
    const fromVal = 0;
    const toVal = Math.round(value);

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setOffset(fromOffset + (toOffset - fromOffset) * eased);
      setDisplay(Math.round(fromVal + (toVal - fromVal) * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [pct, value, circumference, reduce]);

  return (
    <div className={cn("relative inline-flex flex-col items-center", className)}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--input)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="drop-shadow-[0_0_8px_var(--accent-glow)]"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-3xl font-semibold tabular-nums text-[var(--foreground)]">
          {display}
        </span>
        <span className="text-xs text-[var(--muted)]">{label}</span>
      </div>
    </div>
  );
}
