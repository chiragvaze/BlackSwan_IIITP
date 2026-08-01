import { create } from "zustand";
import type { AgentId, AgentNodeState, AgentStatus } from "@/types";
import { AGENTS } from "@/constants";

interface UIState {
  sidebarOpen: boolean;
  aiControlOpen: boolean;
  agents: AgentNodeState[];
  pipelineRunning: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setAiControlOpen: (open: boolean) => void;
  setAgentStatus: (id: AgentId, status: AgentStatus, message?: string) => void;
  resetAgents: () => void;
  setPipelineRunning: (running: boolean) => void;
}

const initialAgents = (): AgentNodeState[] =>
  AGENTS.map((a) => ({ id: a.id, status: "idle" as AgentStatus }));

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  aiControlOpen: false,
  agents: initialAgents(),
  pipelineRunning: false,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setAiControlOpen: (open) => set({ aiControlOpen: open }),
  setAgentStatus: (id, status, message) =>
    set((s) => ({
      agents: s.agents.map((a) =>
        a.id === id ? { ...a, status, message } : a
      ),
    })),
  resetAgents: () => set({ agents: initialAgents() }),
  setPipelineRunning: (running) => set({ pipelineRunning: running }),
}));
