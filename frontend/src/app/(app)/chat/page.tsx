"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Send } from "lucide-react";
import { FutureSelfOrb } from "@/components/chat/FutureSelfOrb";
import { Waveform } from "@/components/chat/Waveform";
import { ChatBubble } from "@/components/chat/ChatBubble";
import { GlassCard } from "@/components/common/GlassCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SUGGESTED_CHAT_REPLIES } from "@/constants";
import { useChatHistory, useChatStream } from "@/features/future-self/hooks";
import type { ChatMessage } from "@/types";
import { pageTransition } from "@/animations/variants";
import { SkeletonBlock } from "@/components/common/LoadingSkeleton";

export default function ChatPage() {
  const history = useChatHistory();
  const { send, streaming, partial } = useChatStream();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (history.data) setMessages(history.data);
  }, [history.data]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, partial]);

  async function handleSend(text: string) {
    const trimmed = text.trim();
    if (!trimmed || streaming) return;
    setInput("");
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    try {
      const reply = await send(trimmed);
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: "assistant", content: reply },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          content: "I couldn't reach the channel just now. Try again in a moment.",
        },
      ]);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void handleSend(input);
  }

  return (
    <motion.div
      className="mx-auto flex h-[calc(100dvh-7rem)] max-w-3xl flex-col gap-4"
      initial={pageTransition.initial}
      animate={pageTransition.animate}
      transition={pageTransition.transition}
    >
      <div className="flex items-center gap-4">
        <FutureSelfOrb speaking={streaming} size={72} />
        <div>
          <h1 className="font-display text-3xl tracking-tight">Future Self Chat</h1>
          <p className="text-sm text-[var(--muted)]">
            Speak with the version of you who already became.
          </p>
          <Waveform active={streaming} className="mt-2" />
        </div>
      </div>

      <GlassCard className="flex min-h-0 flex-1 flex-col" hover={false} padding="sm">
        <div className="flex-1 space-y-4 overflow-y-auto px-2 py-3">
          {history.isLoading ? <SkeletonBlock className="h-24" /> : null}
          {messages.map((m) => (
            <ChatBubble key={m.id ?? m.content.slice(0, 12)} message={m} />
          ))}
          {streaming && partial ? (
            <ChatBubble message={{ role: "assistant", content: partial }} />
          ) : null}
          <div ref={bottomRef} />
        </div>

        <div className="flex flex-wrap gap-2 border-t border-[var(--border)] px-2 py-3">
          {SUGGESTED_CHAT_REPLIES.map((reply) => (
            <button
              key={reply}
              type="button"
              disabled={streaming}
              onClick={() => void handleSend(reply)}
              className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              {reply}
            </button>
          ))}
        </div>

        <form onSubmit={onSubmit} className="flex gap-2 border-t border-[var(--border)] p-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your future self…"
            disabled={streaming}
          />
          <Button type="submit" size="icon" disabled={streaming || !input.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </GlassCard>
    </motion.div>
  );
}
