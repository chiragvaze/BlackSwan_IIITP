"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/common/GlassCard";
import { AnimatedButton } from "@/components/common/AnimatedButton";
import { SkeletonBlock } from "@/components/common/LoadingSkeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useProfile, useUpdateProfile } from "@/features/identity/hooks";
import { useAuthStore } from "@/store/auth";
import { pageTransition } from "@/animations/variants";

const schema = z.object({
  full_name: z.string().min(1),
  dream_career: z.string().optional(),
  goals: z.string().optional(),
  strengths: z.string().optional(),
  weaknesses: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

function joinList(value?: string[] | unknown) {
  return Array.isArray(value) ? value.join(", ") : "";
}

function splitList(value?: string) {
  if (!value?.trim()) return [];
  return value.split(/[,|\n]/).map((s) => s.trim()).filter(Boolean);
}

export default function ProfilePage() {
  const { data, isLoading } = useProfile();
  const update = useUpdateProfile();
  const setUser = useAuthStore((s) => s.setUser);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      full_name: "",
      dream_career: "",
      goals: "",
      strengths: "",
      weaknesses: "",
    },
  });

  useEffect(() => {
    if (!data) return;
    form.reset({
      full_name: data.full_name,
      dream_career: String(data.profile?.dream_career ?? ""),
      goals: joinList(data.profile?.goals),
      strengths: joinList(data.profile?.strengths),
      weaknesses: joinList(data.profile?.weaknesses),
    });
  }, [data, form]);

  async function onSubmit(values: FormValues) {
    const user = await update.mutateAsync({
      full_name: values.full_name,
      profile: {
        dream_career: values.dream_career,
        goals: splitList(values.goals),
        strengths: splitList(values.strengths),
        weaknesses: splitList(values.weaknesses),
      },
    });
    setUser(user);
  }

  if (isLoading) return <SkeletonBlock className="h-80 max-w-2xl" />;

  return (
    <motion.div
      className="mx-auto max-w-2xl space-y-6"
      initial={pageTransition.initial}
      animate={pageTransition.animate}
      transition={pageTransition.transition}
    >
      <div>
        <h1 className="font-display text-3xl tracking-tight">Profile</h1>
        <p className="mt-1 text-[var(--muted)]">
          Your present identity inputs that drive every agent.
        </p>
      </div>

      <GlassCard hover={false}>
        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <Label>Full name</Label>
            <Input {...form.register("full_name")} />
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input value={data?.email ?? ""} disabled />
          </div>
          <div className="space-y-2">
            <Label>Dream career</Label>
            <Input {...form.register("dream_career")} />
          </div>
          <div className="space-y-2">
            <Label>Goals</Label>
            <Textarea {...form.register("goals")} />
          </div>
          <div className="space-y-2">
            <Label>Strengths</Label>
            <Textarea {...form.register("strengths")} />
          </div>
          <div className="space-y-2">
            <Label>Weaknesses</Label>
            <Textarea {...form.register("weaknesses")} />
          </div>
          <AnimatedButton type="submit" disabled={update.isPending}>
            {update.isPending ? "Saving…" : "Save profile"}
          </AnimatedButton>
          {update.isSuccess ? (
            <p className="text-sm text-[var(--success)]">Profile updated.</p>
          ) : null}
        </form>
      </GlassCard>
    </motion.div>
  );
}
