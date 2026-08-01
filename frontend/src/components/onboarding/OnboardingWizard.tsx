"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { GlassCard } from "@/components/common/GlassCard";
import { AnimatedButton } from "@/components/common/AnimatedButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { LEARNING_STYLES } from "@/constants";
import { useOnboarding } from "@/features/identity/hooks";

const schema = z.object({
  dream_career: z.string().min(2, "Required"),
  goals: z.string().min(2, "Add at least one goal"),
  interests: z.string().min(2, "Add interests"),
  learning_style: z.string().min(1),
  current_habits: z.string().min(1, "Add habits"),
  weaknesses: z.string().min(1, "Add weaknesses"),
  strengths: z.string().min(1, "Add strengths"),
  daily_available_time_minutes: z.coerce.number().min(15).max(720),
  motivation_level: z.coerce.number().min(1).max(10),
  aspirations: z.string().optional(),
  personal_values: z.string().optional(),
  skills: z.string().optional(),
  personality: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

const STEPS = [
  { key: "dream", title: "Dream career", fields: ["dream_career"] },
  { key: "goals", title: "Goals & interests", fields: ["goals", "interests"] },
  { key: "learn", title: "Learning style", fields: ["learning_style"] },
  { key: "habits", title: "Habits & energy", fields: ["current_habits", "daily_available_time_minutes", "motivation_level"] },
  { key: "self", title: "Strengths & weaknesses", fields: ["strengths", "weaknesses"] },
  { key: "identity", title: "Deeper identity", fields: ["aspirations", "personal_values", "skills", "personality"] },
] as const;

function splitList(value?: string) {
  if (!value?.trim()) return [];
  return value
    .split(/[,|\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function OnboardingWizard() {
  const router = useRouter();
  const mutation = useOnboarding();
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      dream_career: "",
      goals: "",
      interests: "",
      learning_style: "project_based",
      current_habits: "",
      weaknesses: "",
      strengths: "",
      daily_available_time_minutes: 90,
      motivation_level: 7,
      aspirations: "",
      personal_values: "",
      skills: "",
      personality: "",
    },
    mode: "onChange",
  });

  const progress = ((step + 1) / STEPS.length) * 100;

  async function next() {
    const fields = [...STEPS[step].fields] as (keyof FormValues)[];
    const valid = await form.trigger(fields);
    if (!valid) return;
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
      return;
    }
    await submit();
  }

  async function submit() {
    setError(null);
    const values = form.getValues();
    try {
      await mutation.mutateAsync({
        dream_career: values.dream_career,
        goals: splitList(values.goals),
        interests: splitList(values.interests),
        learning_style: values.learning_style,
        current_habits: splitList(values.current_habits),
        weaknesses: splitList(values.weaknesses),
        strengths: splitList(values.strengths),
        daily_available_time_minutes: values.daily_available_time_minutes,
        motivation_level: values.motivation_level,
        aspirations: splitList(values.aspirations),
        personal_values: splitList(values.personal_values),
        skills: splitList(values.skills),
        personality: splitList(values.personality),
      });
      router.replace("/dashboard");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Onboarding failed");
    }
  }

  return (
    <GlassCard className="mx-auto w-full max-w-xl" hover={false}>
      <div className="mb-6">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
          Onboarding · {step + 1}/{STEPS.length}
        </p>
        <h1 className="mt-2 font-display text-3xl tracking-tight">{STEPS[step].title}</h1>
        <Progress value={progress} className="mt-4" />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={STEPS[step].key}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -12 }}
          transition={{ duration: 0.28 }}
          className="space-y-4"
        >
          {step === 0 && (
            <Field label="Who are you becoming?" error={form.formState.errors.dream_career?.message}>
              <Input placeholder="e.g. Staff AI Engineer" {...form.register("dream_career")} />
            </Field>
          )}

          {step === 1 && (
            <>
              <Field label="Goals (comma-separated)" error={form.formState.errors.goals?.message}>
                <Textarea placeholder="Ship a product, master systems design…" {...form.register("goals")} />
              </Field>
              <Field label="Interests" error={form.formState.errors.interests?.message}>
                <Textarea placeholder="LLMs, product design, teaching…" {...form.register("interests")} />
              </Field>
            </>
          )}

          {step === 2 && (
            <Field label="Learning style">
              <div className="grid gap-2 sm:grid-cols-2">
                {LEARNING_STYLES.map((style) => {
                  const selected = form.watch("learning_style") === style.value;
                  return (
                    <button
                      key={style.value}
                      type="button"
                      onClick={() => form.setValue("learning_style", style.value, { shouldValidate: true })}
                      className={`rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                        selected
                          ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]"
                          : "border-[var(--border)] hover:bg-[var(--input)]"
                      }`}
                    >
                      {style.label}
                    </button>
                  );
                })}
              </div>
            </Field>
          )}

          {step === 3 && (
            <>
              <Field label="Current habits" error={form.formState.errors.current_habits?.message}>
                <Textarea placeholder="Morning journaling, late-night coding…" {...form.register("current_habits")} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Daily available minutes">
                  <Input type="number" min={15} max={720} {...form.register("daily_available_time_minutes")} />
                </Field>
                <Field label="Motivation (1–10)">
                  <Input type="number" min={1} max={10} {...form.register("motivation_level")} />
                </Field>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <Field label="Strengths" error={form.formState.errors.strengths?.message}>
                <Textarea placeholder="Fast learning, communication…" {...form.register("strengths")} />
              </Field>
              <Field label="Weaknesses" error={form.formState.errors.weaknesses?.message}>
                <Textarea placeholder="Procrastination, context switching…" {...form.register("weaknesses")} />
              </Field>
            </>
          )}

          {step === 5 && (
            <>
              <Field label="Aspirations">
                <Textarea placeholder="Lead a research lab…" {...form.register("aspirations")} />
              </Field>
              <Field label="Personal values">
                <Textarea placeholder="Curiosity, craft, impact…" {...form.register("personal_values")} />
              </Field>
              <Field label="Skills">
                <Textarea placeholder="Python, React, writing…" {...form.register("skills")} />
              </Field>
              <Field label="Personality traits">
                <Textarea placeholder="Analytical, optimistic…" {...form.register("personality")} />
              </Field>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {error ? <p className="mt-4 text-sm text-[var(--danger)]">{error}</p> : null}

      <div className="mt-8 flex items-center justify-between gap-3">
        <Button
          type="button"
          variant="ghost"
          disabled={step === 0 || mutation.isPending}
          onClick={() => setStep((s) => Math.max(0, s - 1))}
        >
          Back
        </Button>
        <AnimatedButton type="button" onClick={() => void next()} disabled={mutation.isPending}>
          {step === STEPS.length - 1
            ? mutation.isPending
              ? "Saving…"
              : "Enter FutureSelf OS"
            : "Continue"}
        </AnimatedButton>
      </div>
    </GlassCard>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
      {error ? <p className="text-xs text-[var(--danger)]">{error}</p> : null}
    </div>
  );
}
