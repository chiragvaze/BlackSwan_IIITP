"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/utils/cn";

interface LoadingSkeletonProps {
  className?: string;
  lines?: number;
}

export function LoadingSkeleton({ className, lines = 1 }: LoadingSkeletonProps) {
  const reduce = useReducedMotion();

  return (
    <div className={cn("space-y-3", className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <motion.div
          key={i}
          className="h-4 w-full overflow-hidden rounded-lg bg-[var(--input)]"
          style={{ width: `${100 - i * 12}%` }}
          animate={
            reduce
              ? undefined
              : {
                  opacity: [0.45, 0.85, 0.45],
                }
          }
          transition={{
            duration: 1.6,
            repeat: Infinity,
            delay: i * 0.12,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

export function SkeletonBlock({ className }: { className?: string }) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={cn("rounded-2xl bg-[var(--input)]", className)}
      animate={reduce ? undefined : { opacity: [0.4, 0.75, 0.4] }}
      transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}
