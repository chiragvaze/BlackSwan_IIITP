"use client";

import { motion, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/utils/cn";

interface GlassCardProps extends HTMLMotionProps<"div"> {
  hover?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
}

const paddingMap = {
  none: "p-0",
  sm: "p-4",
  md: "p-5",
  lg: "p-6",
};

export function GlassCard({
  className,
  children,
  hover = true,
  padding = "md",
  ...props
}: GlassCardProps) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={cn(
        "glass relative overflow-hidden rounded-2xl",
        paddingMap[padding],
        className
      )}
      initial={false}
      whileHover={
        hover && !reduce
          ? { y: -4, transition: { duration: 0.25 } }
          : undefined
      }
      {...props}
    >
      {children}
    </motion.div>
  );
}
