"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/utils/cn";

interface FutureSelfOrbProps {
  speaking?: boolean;
  size?: number;
  className?: string;
}

export function FutureSelfOrb({ speaking = false, size = 96, className }: FutureSelfOrbProps) {
  const reduce = useReducedMotion();

  return (
    <div className={cn("relative flex items-center justify-center", className)} style={{ width: size, height: size }}>
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background:
            "radial-gradient(circle at 35% 30%, rgba(255,255,255,0.35), transparent 45%), radial-gradient(circle at 50% 50%, var(--accent), var(--accent-secondary))",
        }}
        animate={
          reduce
            ? undefined
            : speaking
              ? { scale: [1, 1.08, 0.98, 1.05, 1], opacity: [0.9, 1, 0.95, 1] }
              : { scale: [1, 1.04, 1], opacity: [0.85, 1, 0.85] }
        }
        transition={{ duration: speaking ? 1.2 : 3.2, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="glow-orb absolute inset-[-18%] rounded-full opacity-60"
        style={{ background: "radial-gradient(circle, var(--accent-glow), transparent 70%)" }}
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
      />
      <span className="relative font-display text-xs font-semibold tracking-[0.2em] text-[var(--background)]">
        YOU+
      </span>
    </div>
  );
}
