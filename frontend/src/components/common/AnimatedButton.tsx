"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/utils/cn";

export function AnimatedButton({ className, children, ...props }: ButtonProps) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      whileHover={reduce || props.disabled ? undefined : { scale: 1.02 }}
      whileTap={reduce || props.disabled ? undefined : { scale: 0.98 }}
      className="inline-flex"
    >
      <Button className={cn(className)} {...props}>
        {children}
      </Button>
    </motion.div>
  );
}
