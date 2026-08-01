"use client";

import { Bookmark, Check, ExternalLink, ThumbsDown, ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRecommendationFeedback } from "@/features/recommendations/hooks";
import type { RecommendationItem } from "@/types";
import { GlassCard } from "@/components/common/GlassCard";
import { cn } from "@/utils/cn";

interface RecommendationCardProps {
  item: RecommendationItem;
  className?: string;
}

export function RecommendationCard({ item, className }: RecommendationCardProps) {
  const feedback = useRecommendationFeedback();

  function send(action: "like" | "dislike" | "bookmark" | "complete") {
    feedback.mutate({ action, item, relevance_score: item.relevance_score ?? null });
  }

  return (
    <GlassCard className={cn("flex flex-col gap-3", className)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wider text-[var(--accent)]">
            {item.type || "Resource"}
          </p>
          <h3 className="mt-1 font-display text-lg leading-snug">{item.title}</h3>
        </div>
        {typeof item.impact_score === "number" ? (
          <span className="rounded-lg bg-[var(--accent)]/15 px-2 py-1 text-xs text-[var(--accent)]">
            {Math.round(item.impact_score)} impact
          </span>
        ) : null}
      </div>
      <p className="text-sm text-[var(--muted)]">{item.description}</p>
      <p className="text-sm text-[var(--foreground)]/90">
        <span className="text-[var(--highlight)]">Why: </span>
        {item.why}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => send("like")}
          disabled={feedback.isPending}
        >
          <ThumbsUp className="h-3.5 w-3.5" />
          Like
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => send("dislike")}
          disabled={feedback.isPending}
        >
          <ThumbsDown className="h-3.5 w-3.5" />
          Dislike
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => send("bookmark")}
          disabled={feedback.isPending}
        >
          <Bookmark className="h-3.5 w-3.5" />
          Save
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => send("complete")}
          disabled={feedback.isPending}
        >
          <Check className="h-3.5 w-3.5" />
          Completed
        </Button>
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
        {item.difficulty ? <span>{item.difficulty}</span> : null}
        {item.duration ? <span>· {item.duration}</span> : null}
        {item.source ? <span>· {item.source}</span> : null}
        {item.url ? (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
          >
            Open <ExternalLink className="h-3 w-3" />
          </a>
        ) : null}
      </div>
    </GlassCard>
  );
}
