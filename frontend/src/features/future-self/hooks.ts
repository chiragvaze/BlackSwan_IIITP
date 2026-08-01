"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { chatApi } from "@/services/api";
import type { ChatMessage } from "@/types";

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
      })) as ChatMessage[];
    },
  });
}

export function useChatStream() {
  const queryClient = useQueryClient();
  const [streaming, setStreaming] = useState(false);
  const [partial, setPartial] = useState("");

  const send = useCallback(async (message: string, onToken?: (t: string) => void) => {
    setStreaming(true);
    setPartial("");
    try {
      const response = await chatApi.send(message);
      if (!response.body) throw new Error("No stream body");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let full = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        full += chunk;
        setPartial(full);
        onToken?.(chunk);
      }
      await queryClient.invalidateQueries({ queryKey: ["chat", "history"] });
      return full;
    } finally {
      setStreaming(false);
    }
  }, [queryClient]);

  return { send, streaming, partial, setPartial };
}

export function useChatMutation() {
  return useMutation({
    mutationFn: async (message: string) => {
      const response = await chatApi.send(message);
      if (!response.body) throw new Error("No stream body");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let full = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
      }
      return full;
    },
  });
}
