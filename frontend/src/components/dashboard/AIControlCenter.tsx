"use client";

import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import { X, Zap } from "lucide-react";
import { AgentStatusNode } from "./AgentStatusNode";
import { AnimatedButton } from "@/components/common/AnimatedButton";
import { Button } from "@/components/ui/button";
import { AGENTS, API_URL } from "@/constants";
import { useUIStore } from "@/store/ui";
import { useAuthStore } from "@/store/auth";
import type { AgentId } from "@/types";

const NODE_POSITIONS = [
  { x: 18, y: 22 },
  { x: 50, y: 10 },
  { x: 82, y: 22 },
  { x: 18, y: 72 },
  { x: 50, y: 86 },
  { x: 82, y: 72 },
];

export function AIControlCenter({ className }: { className?: string }) {
  const open = useUIStore((s) => s.aiControlOpen);
  const setOpen = useUIStore((s) => s.setAiControlOpen);
  const agents = useUIStore((s) => s.agents);
  const setAgentStatus = useUIStore((s) => s.setAgentStatus);
  const resetAgents = useUIStore((s) => s.resetAgents);
  const pipelineRunning = useUIStore((s) => s.pipelineRunning);
  const setPipelineRunning = useUIStore((s) => s.setPipelineRunning);
  const accessToken = useAuthStore((s) => s.accessToken);
  const queryClient = useQueryClient();
  const reduce = useReducedMotion();

  const runPipeline = useCallback(async () => {
    if (pipelineRunning) return;
    resetAgents();
    setPipelineRunning(true);

    try {
      const response = await fetch(`${API_URL}/api/agents/pipeline/stream`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({ force_refresh: true }),
      });

      if (!response.ok || !response.body) {
        throw new Error("Pipeline stream failed");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const chunks = buffer.split("\n\n");
        buffer = chunks.pop() ?? "";

        for (const chunk of chunks) {
          const lines = chunk.split("\n");
          let event = "message";
          let data = "";
          for (const line of lines) {
            if (line.startsWith("event:")) event = line.slice(6).trim();
            if (line.startsWith("data:")) data += line.slice(5).trim();
          }
          if (!data) continue;

          try {
            const parsed = JSON.parse(data) as {
              type?: string;
              agent?: string;
              status?: string;
              message?: string;
            };
            const agentId = (parsed.agent || extractAgent(event)) as AgentId | null;
            if (agentId && AGENTS.some((a) => a.id === agentId)) {
              const status =
                parsed.status === "done" || event.includes("complete")
                  ? "done"
                  : parsed.status === "error"
                    ? "error"
                    : "running";
              setAgentStatus(agentId, status, parsed.message);
            }

            if (event === "pipeline_complete" || parsed.type === "pipeline_complete") {
              AGENTS.forEach((a) => setAgentStatus(a.id, "done"));
            }
          } catch {
            // ignore malformed SSE payloads
          }
        }
      }

      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      await queryClient.invalidateQueries({ queryKey: ["recommendations"] });
      await queryClient.invalidateQueries({ queryKey: ["planner"] });
      await queryClient.invalidateQueries({ queryKey: ["growth-timeline"] });
    } catch {
      AGENTS.forEach((a) => {
        const current = useUIStore.getState().agents.find((x) => x.id === a.id);
        if (current?.status === "running" || current?.status === "idle") {
          setAgentStatus(a.id, "error");
        }
      });
    } finally {
      setPipelineRunning(false);
    }
  }, [
    accessToken,
    pipelineRunning,
    queryClient,
    resetAgents,
    setAgentStatus,
    setPipelineRunning,
  ]);

  return (
    <>
      <AnimatedButton
        variant="highlight"
        onClick={() => {
          setOpen(true);
          void runPipeline();
        }}
        className={className}
      >
        <Zap className="h-4 w-4" />
        Analyze My Growth
      </AnimatedButton>

      <AnimatePresence>
        {open ? (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              aria-label="Close AI Control Center"
              onClick={() => setOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-modal
              aria-labelledby="ai-control-title"
              className="glass relative z-10 w-full max-w-3xl rounded-3xl p-6 md:p-8"
              initial={reduce ? false : { scale: 0.96, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={reduce ? undefined : { scale: 0.98, opacity: 0 }}
            >
              <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                  <h2
                    id="ai-control-title"
                    className="font-display text-2xl tracking-tight"
                  >
                    AI Control Center
                  </h2>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    Six agents collaborating on your identity-aligned growth plan.
                  </p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setOpen(false)}>
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <div className="relative mx-auto aspect-[4/3] w-full max-w-xl">
                <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" aria-hidden>
                  {NODE_POSITIONS.map((from, i) =>
                    NODE_POSITIONS.slice(i + 1).map((to, j) => (
                      <motion.line
                        key={`${i}-${j}`}
                        x1={from.x}
                        y1={from.y}
                        x2={to.x}
                        y2={to.y}
                        stroke="var(--accent)"
                        strokeWidth="0.35"
                        strokeOpacity="0.35"
                        initial={false}
                        animate={
                          pipelineRunning && !reduce
                            ? { strokeOpacity: [0.15, 0.55, 0.15] }
                            : { strokeOpacity: 0.25 }
                        }
                        transition={{
                          duration: 2.2,
                          repeat: Infinity,
                          delay: (i + j) * 0.1,
                        }}
                      />
                    ))
                  )}
                </svg>

                {agents.map((agent, index) => {
                  const pos = NODE_POSITIONS[index];
                  return (
                    <div
                      key={agent.id}
                      className="absolute -translate-x-1/2 -translate-y-1/2"
                      style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    >
                      <AgentStatusNode agent={agent} />
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <Button variant="secondary" onClick={() => setOpen(false)}>
                  Close
                </Button>
                <AnimatedButton onClick={() => void runPipeline()} disabled={pipelineRunning}>
                  {pipelineRunning ? "Running…" : "Run again"}
                </AnimatedButton>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

function extractAgent(event: string): AgentId | null {
  const ids = AGENTS.map((a) => a.id);
  for (const id of ids) {
    if (event.includes(id)) return id;
  }
  return null;
}
