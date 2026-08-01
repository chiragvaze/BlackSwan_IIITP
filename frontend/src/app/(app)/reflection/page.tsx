"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/common/GlassCard";
import { AnimatedButton } from "@/components/common/AnimatedButton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useSubmitReflection } from "@/features/reflection/hooks";
import { pageTransition } from "@/animations/variants";

const schema = z.object({
  proud_of: z.string().min(1, "Required"),
  learned: z.string().min(1, "Required"),
  distracted_by: z.string().optional(),
  improve_tomorrow: z.string().optional(),
  mood: z.string().min(1),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

const MOODS = ["energized", "focused", "neutral", "tired", "frustrated", "inspired"];

export default function ReflectionPage() {
  const mutation = useSubmitReflection();
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      proud_of: "",
      learned: "",
      distracted_by: "",
      improve_tomorrow: "",
      mood: "neutral",
      notes: "",
    },
  });

  async function onSubmit(values: FormValues) {
    setError(null);
    setResult(null);
    try {
      const res = await mutation.mutateAsync(values);
      setResult(res.insights || "Reflection captured. Your agents will adapt tomorrow.");
      form.reset({ ...values, proud_of: "", learned: "", distracted_by: "", improve_tomorrow: "", notes: "" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to submit reflection");
    }
  }

  return (
    <motion.div
      className="mx-auto max-w-2xl space-y-6"
      initial={pageTransition.initial}
      animate={pageTransition.animate}
      transition={pageTransition.transition}
    >
      <div>
        <h1 className="font-display text-3xl tracking-tight">Evening Reflection</h1>
        <p className="mt-1 text-[var(--muted)]">
          Close the loop so Behavior and Reflection agents can update your trajectory.
        </p>
      </div>

      <GlassCard hover={false}>
        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <Label>What are you proud of?</Label>
            <Textarea {...form.register("proud_of")} />
          </div>
          <div className="space-y-2">
            <Label>What did you learn?</Label>
            <Textarea {...form.register("learned")} />
          </div>
          <div className="space-y-2">
            <Label>What distracted you?</Label>
            <Textarea {...form.register("distracted_by")} />
          </div>
          <div className="space-y-2">
            <Label>Improve tomorrow</Label>
            <Textarea {...form.register("improve_tomorrow")} />
          </div>
          <div className="space-y-2">
            <Label>Mood</Label>
            <div className="flex flex-wrap gap-2">
              {MOODS.map((mood) => {
                const selected = form.watch("mood") === mood;
                return (
                  <button
                    key={mood}
                    type="button"
                    onClick={() => form.setValue("mood", mood)}
                    className={`rounded-lg border px-3 py-1.5 text-sm capitalize ${
                      selected
                        ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]"
                        : "border-[var(--border)] text-[var(--muted)]"
                    }`}
                  >
                    {mood}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="space-y-2">
            <Label>Notes</Label>
            <Input {...form.register("notes")} placeholder="Anything else worth remembering" />
          </div>
          {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}
          {result ? <p className="text-sm text-[var(--success)]">{result}</p> : null}
          <AnimatedButton type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? "Processing…" : "Submit reflection"}
          </AnimatedButton>
        </form>
      </GlassCard>
    </motion.div>
  );
}
