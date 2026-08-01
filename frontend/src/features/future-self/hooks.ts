"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { chatApi } from "@/services/api";
import type { ChatMessage, RecommendationItem } from "@/types";

async function readSseChat(
  response: Response,
  handlers: {
    onStatus?: (message: string) => void;
    onToken?: (token: string, full: string) => void;
    onRecommendations?: (items: RecommendationItem[]) => void;
  }
): Promise<{ text: string; recommendations: RecommendationItem[] }> {
  if (!response.body) throw new Error("No stream body");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let full = "";
  let recommendations: RecommendationItem[] = [];
  let eventName = "message";

  const flushEvent = (raw: string) => {
    const lines = raw.split("\n");
    let dataLines: string[] = [];
    let localEvent = eventName;
    for (const line of lines) {
      if (line.startsWith("event:")) {
        localEvent = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trim());
      }
    }
    if (!dataLines.length) return;
    const payload = dataLines.join("\n");
    try {
      const parsed = JSON.parse(payload) as {
        type?: string;
        message?: string;
        content?: string;
        items?: RecommendationItem[];
        recommendations?: RecommendationItem[];
      };
      const type = parsed.type || localEvent;
      if (type === "status" && parsed.message) {
        handlers.onStatus?.(parsed.message);
      } else if (type === "token" && parsed.content) {
        full += parsed.content;
        handlers.onToken?.(parsed.content, full);
      } else if (type === "recommendations") {
        recommendations = parsed.items || parsed.recommendations || [];
        handlers.onRecommendations?.(recommendations);
      } else if (type === "done") {
        recommendations = parsed.recommendations || recommendations;
        handlers.onRecommendations?.(recommendations);
      }
    } catch {
      // Non-JSON chunk — treat as plain text token (compat)
      full += payload;
      handlers.onToken?.(payload, full);
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n\n");
    buffer = parts.pop() || "";
    for (const part of parts) {
      if (part.trim()) flushEvent(part);
    }
  }
  if (buffer.trim()) flushEvent(buffer);
  return { text: full, recommendations };
}

export function useChatHistory() {
  return useQuery({
    queryKey: ["chat", "history"],
    queryFn: async () => {
      const data = await chatApi.history();
      return (data.messages ?? []).map((m, i) => ({
        id: m.id ?? `hist-${i}`,
        role: m.role,
        content: m.content,
        created_at: m.created_at,
        recommendations: (m as ChatMessage).recommendations,
      })) as ChatMessage[];
    },
  });
}

export function useChatStream() {
  const queryClient = useQueryClient();
  const [streaming, setStreaming] = useState(false);
  const [partial, setPartial] = useState("");
  const [status, setStatus] = useState("");
  const [liveRecommendations, setLiveRecommendations] = useState<RecommendationItem[]>(
    []
  );

  const send = useCallback(
    async (message: string) => {
      setStreaming(true);
      setPartial("");
      setStatus("Connecting to Future Self…");
      setLiveRecommendations([]);
      try {
        const response = await chatApi.send(message);
        const result = await readSseChat(response, {
          onStatus: (msg) => setStatus(msg),
          onToken: (_t, full) => setPartial(full),
          onRecommendations: (items) => setLiveRecommendations(items),
        });
        await queryClient.invalidateQueries({ queryKey: ["chat", "history"] });
        await queryClient.invalidateQueries({ queryKey: ["recommendations"] });
        await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
        return result;
      } finally {
        setStreaming(false);
        setStatus("");
      }
    },
    [queryClient]
  );

  return {
    send,
    streaming,
    partial,
    status,
    liveRecommendations,
    setPartial,
  };
}

export function useChatMutation() {
  return useMutation({
    mutationFn: async (message: string) => {
      const response = await chatApi.send(message);
      return readSseChat(response, {});
    },
  });
}
