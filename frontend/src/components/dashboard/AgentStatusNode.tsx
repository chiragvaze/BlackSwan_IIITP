"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { AgentNodeState, AgentStatus } from "@/types";
import { AGENTS } from "@/constants";
import { cn } from "@/utils/cn";

const statusColor: Record<AgentStatus, string> = {
  idle: "var(--muted)",
  running: "var(--accent)",
  done: "var(--success)",
  error: "var(--danger)",
};

interface AgentStatusNodeProps {
  agent: AgentNodeState;
  className?: string;
}

export function AgentStatusNode({ agent, className }: AgentStatusNodeProps) {
  const reduce = useReducedMotion();
  const meta = AGENTS.find((a) => a.id === agent.id);
  const color = statusColor[agent.status];

  return (
    <div className={cn("flex flex-col items-center gap-2", className)}>
      <motion.div
        className="relative flex h-16 w-16 items-center justify-center rounded-full border border-[var(--glass-border)] bg-[var(--glass)]"
        style={{ boxShadow: `0 0 24px color-mix(in srgb, ${color} 35%, transparent)` }}
        animate={
          agent.status === "running" && !reduce
            ? { scale: [1, 1.06, 1] }
            : { scale: 1 }
        }
        transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
      >
        <span
          className="absolute inset-0 rounded-full opacity-40"
          style={{
            background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
          }}
        />
        <span className="relative font-display text-sm font-semibold uppercase tracking-wide">
          {meta?.label.slice(0, 3)}
        </span>
      </motion.div>
      <div className="text-center">
        <p className="text-sm font-medium">{meta?.label}</p>
        <p className="text-xs capitalize text-[var(--muted)]">{agent.status}</p>
      </div>
    </div>
  );
}
