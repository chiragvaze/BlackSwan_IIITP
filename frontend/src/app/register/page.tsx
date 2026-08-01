"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuroraBackground } from "@/components/common/AuroraBackground";
import { GlassCard } from "@/components/common/GlassCard";
import { AnimatedButton } from "@/components/common/AnimatedButton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authApi } from "@/services/api";
import { useAuthStore } from "@/store/auth";
import { APP_NAME } from "@/constants";

const schema = z.object({
  full_name: z.string().min(1, "Name is required"),
  email: z.string().email(),
  password: z.string().min(8, "At least 8 characters"),
});

type FormValues = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [error, setError] = useState<string | null>(null);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { full_name: "", email: "", password: "" },
  });

  async function onSubmit(values: FormValues) {
    setError(null);
    try {
      const res = await authApi.register(values);
      setAuth(res.user, res.tokens);
      router.replace(res.user.onboarding_completed ? "/dashboard" : "/onboarding");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Registration failed");
    }
  }

  return (
    <AuroraBackground>
      <div className="flex min-h-dvh items-center justify-center p-6">
        <GlassCard className="w-full max-w-md" hover={false}>
          <h1 className="font-display text-3xl tracking-tight">Create your OS</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Join {APP_NAME} and map your future identity.
          </p>
          <form className="mt-8 space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <Label htmlFor="full_name">Full name</Label>
              <Input id="full_name" autoComplete="name" {...form.register("full_name")} />
              {form.formState.errors.full_name ? (
                <p className="text-xs text-[var(--danger)]">
                  {form.formState.errors.full_name.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="email" {...form.register("email")} />
              {form.formState.errors.email ? (
                <p className="text-xs text-[var(--danger)]">{form.formState.errors.email.message}</p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                {...form.register("password")}
              />
              {form.formState.errors.password ? (
                <p className="text-xs text-[var(--danger)]">
                  {form.formState.errors.password.message}
                </p>
              ) : null}
            </div>
            {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}
            <AnimatedButton type="submit" className="w-full" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Creating…" : "Create account"}
            </AnimatedButton>
          </form>
          <p className="mt-6 text-center text-sm text-[var(--muted)]">
            Already have an account?{" "}
            <Link href="/login" className="text-[var(--accent)] hover:underline">
              Sign in
            </Link>
          </p>
        </GlassCard>
      </div>
    </AuroraBackground>
  );
}
