"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, CircleDashed, Loader2 } from "lucide-react";
import { cn } from "@/utils/cn";

const AGENTS = [
  { id: "identity", label: "Identity Agent", desc: "Analyzing your profile..." },
  { id: "memory", label: "Memory Agent", desc: "Retrieving past context..." },
  { id: "discovery", label: "Discovery Agent", desc: "Searching live opportunities..." },
  { id: "ranking", label: "Ranking Agent", desc: "Evaluating relevance & novelty..." },
  { id: "planner", label: "Planner Agent", desc: "Building today's roadmap..." },
  { id: "reflection", label: "Reflection Agent", desc: "Preparing insights..." },
];

export function AgentProgress() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    // Simulate progression for the demo
    const interval = setInterval(() => {
      setActiveIndex((prev) => {
        if (prev < AGENTS.length) return prev + 1;
        clearInterval(interval);
        return prev;
      });
    }, 600); // Fast enough for a demo, but slow enough to read
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col gap-3 w-full max-w-sm mx-auto my-8 p-6 rounded-2xl" 
         style={{ background: "rgba(13,13,32,0.6)", border: "1px solid rgba(139,92,246,0.15)" }}>
      <h3 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
        <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" />
        AI Agents Syncing...
      </h3>
      <div className="space-y-3">
        {AGENTS.map((agent, idx) => {
          const isActive = idx === activeIndex;
          const isDone = idx < activeIndex;
          
          return (
            <div key={agent.id} className="flex items-center gap-3">
              <div className={cn(
                "h-5 w-5 rounded-full flex items-center justify-center transition-colors",
                isDone ? "text-[var(--success)]" : isActive ? "text-[var(--accent)]" : "text-[var(--muted)]"
              )}>
                {isDone ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : isActive ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CircleDashed className="h-4 w-4 opacity-50" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className={cn(
                  "text-xs font-semibold transition-colors",
                  isDone ? "text-white" : isActive ? "text-[var(--accent)]" : "text-[var(--muted)]"
                )}>
                  {agent.label}
                </p>
                {isActive && (
                  <motion.p 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="text-[10px] text-[var(--muted)] mt-0.5"
                  >
                    {agent.desc}
                  </motion.p>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {activeIndex >= AGENTS.length && (
         <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-[var(--success)] font-semibold text-center mt-2">
           Dashboard Ready!
         </motion.p>
      )}
    </div>
  );
}
