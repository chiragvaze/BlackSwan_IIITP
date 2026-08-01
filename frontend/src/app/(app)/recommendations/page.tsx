"use client";

import { motion } from "framer-motion";
import { AICard } from "@/components/common/AICard";
import { SkeletonBlock } from "@/components/common/LoadingSkeleton";
import { RecommendationCard } from "@/components/recommendations/RecommendationCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useRecommendationHistory,
  useTodayRecommendations,
} from "@/features/recommendations/hooks";
import type { RecommendationItem } from "@/types";
import { pageTransition } from "@/animations/variants";

export default function RecommendationsPage() {
  const today = useTodayRecommendations();
  const history = useRecommendationHistory();

  return (
    <motion.div
      className="space-y-6"
      initial={pageTransition.initial}
      animate={pageTransition.animate}
      transition={pageTransition.transition}
    >
      <div>
        <h1 className="font-display text-3xl tracking-tight">Recommendations</h1>
        <p className="mt-1 text-[var(--muted)]">
          Identity-aligned resources curated by your Gap and Curator agents.
        </p>
      </div>

      <Tabs defaultValue="today">
        <TabsList>
          <TabsTrigger value="today">Today</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>
        <TabsContent value="today">
          {today.isLoading ? (
            <div className="grid gap-4 md:grid-cols-2">
              <SkeletonBlock className="h-40" />
              <SkeletonBlock className="h-40" />
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {(today.data ?? []).map((item, i) => (
                <RecommendationCard key={`${item.title}-${i}`} item={item} />
              ))}
              {!today.data?.length ? (
                <AICard title="Nothing curated yet" subtitle="Run Analyze My Growth from the dashboard.">
                  <p className="text-sm text-[var(--muted)]">
                    Your curator agent will populate this feed after the pipeline runs.
                  </p>
                </AICard>
              ) : null}
            </div>
          )}
        </TabsContent>
        <TabsContent value="history">
          {history.isLoading ? (
            <SkeletonBlock className="h-48" />
          ) : (
            <div className="space-y-4">
              {(history.data ?? []).map((batch, index) => {
                const items = (
                  (batch as { items?: RecommendationItem[] }).items ?? []
                ) as RecommendationItem[];
                return (
                  <AICard
                    key={(batch as { _id?: string; id?: string })._id ??
                      (batch as { id?: string }).id ??
                      `batch-${index}`}
                    title={`Set ${index + 1}`}
                    subtitle={
                      (batch as { created_at?: string }).created_at
                        ? new Date(
                            (batch as { created_at: string }).created_at
                          ).toLocaleString()
                        : "Previous curation"
                    }
                  >
                    <div className="grid gap-3 md:grid-cols-2">
                      {items.map((item, i) => (
                        <RecommendationCard key={`${item.title}-${i}`} item={item} />
                      ))}
                      {!items.length ? (
                        <p className="text-sm text-[var(--muted)]">Empty batch</p>
                      ) : null}
                    </div>
                  </AICard>
                );
              })}
              {!history.data?.length ? (
                <p className="text-sm text-[var(--muted)]">No history yet.</p>
              ) : null}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
