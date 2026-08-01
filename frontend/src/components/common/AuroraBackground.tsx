"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/utils/cn";

interface AuroraBackgroundProps {
  className?: string;
  children?: React.ReactNode;
  intensity?: "subtle" | "full";
}

export function AuroraBackground({
  className,
  children,
  intensity = "full",
}: AuroraBackgroundProps) {
  const reduce = useReducedMotion();
  const duration = intensity === "full" ? 18 : 28;

  return (
    <div className={cn("relative min-h-dvh overflow-hidden bg-[var(--background)]", className)}>
      <div className="aurora-mesh" aria-hidden>
        <motion.div
          className="aurora-blob aurora-blob-1"
          animate={
            reduce
              ? undefined
              : {
                  x: [0, 40, -20, 0],
                  y: [0, 30, -10, 0],
                  scale: [1, 1.08, 0.96, 1],
                }
          }
          transition={{ duration, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="aurora-blob aurora-blob-2"
          animate={
            reduce
              ? undefined
              : {
                  x: [0, -50, 20, 0],
                  y: [0, -25, 35, 0],
                  scale: [1, 0.92, 1.1, 1],
                }
          }
          transition={{ duration: duration + 4, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="aurora-blob aurora-blob-3"
          animate={
            reduce
              ? undefined
              : {
                  x: [0, 30, -40, 0],
                  y: [0, -40, 15, 0],
                }
          }
          transition={{ duration: duration + 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="mesh-grid" />
      </div>
      <div className="relative z-10">{children}</div>
    </div>
  );
}
