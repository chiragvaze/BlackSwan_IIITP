"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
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
import { SkeletonBlock } from "@/components/common/LoadingSkeleton";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

type FormValues = z.infer<typeof schema>;

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [error, setError] = useState<string | null>(null);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: FormValues) {
    setError(null);
    try {
      const res = await authApi.login(values);
      setAuth(res.user, res.tokens);
      const next = params.get("next");
      if (!res.user.onboarding_completed) {
        router.replace("/onboarding");
      } else {
        router.replace(next && next.startsWith("/") ? next : "/dashboard");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Login failed");
    }
  }

  return (
    <GlassCard className="w-full max-w-md" hover={false}>
      <h1 className="font-display text-3xl tracking-tight">Welcome back</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        Sign in to continue inside {APP_NAME}.
      </p>
      <form className="mt-8 space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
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
            autoComplete="current-password"
            {...form.register("password")}
          />
          {form.formState.errors.password ? (
            <p className="text-xs text-[var(--danger)]">{form.formState.errors.password.message}</p>
          ) : null}
        </div>
        {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}
        <AnimatedButton type="submit" className="w-full" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Signing in…" : "Sign in"}
        </AnimatedButton>
      </form>
      <p className="mt-6 text-center text-sm text-[var(--muted)]">
        New here?{" "}
        <Link href="/register" className="text-[var(--accent)] hover:underline">
          Create an account
        </Link>
      </p>
    </GlassCard>
  );
}

export default function LoginPage() {
  return (
    <AuroraBackground>
      <div className="flex min-h-dvh items-center justify-center p-6">
        <Suspense fallback={<SkeletonBlock className="h-80 w-full max-w-md" />}>
          <LoginForm />
        </Suspense>
      </div>
    </AuroraBackground>
  );
}
