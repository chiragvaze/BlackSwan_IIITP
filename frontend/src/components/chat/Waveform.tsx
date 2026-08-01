"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/utils/cn";

interface WaveformProps {
  active?: boolean;
  bars?: number;
  className?: string;
}

export function Waveform({ active = false, bars = 16, className }: WaveformProps) {
  const reduce = useReducedMotion();

  return (
    <div className={cn("flex h-8 items-end gap-1", className)} aria-hidden>
      {Array.from({ length: bars }).map((_, i) => (
        <motion.span
          key={i}
          className="w-1 rounded-full bg-[var(--accent)]"
          animate={
            reduce || !active
              ? { height: 6 }
              : {
                  height: [6, 12 + (i % 5) * 4, 8, 18 - (i % 4) * 2, 6],
                }
          }
          transition={{
            duration: 0.9 + (i % 4) * 0.1,
            repeat: Infinity,
            delay: i * 0.04,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}
