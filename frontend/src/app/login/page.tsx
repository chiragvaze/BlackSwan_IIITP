"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Globe, CheckSquare, Square } from "lucide-react";
import { authApi } from "@/services/api";
import { useAuthStore } from "@/store/auth";
import { APP_NAME } from "@/constants";
import { SkeletonBlock } from "@/components/common/LoadingSkeleton";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type FormValues = z.infer<typeof schema>;

const BOTTOM_FEATURES = [
  { icon: "🔒", label: "Your data is private\nand secure" },
  { icon: "🧠", label: "AI that understands\nyou deeply" },
  { icon: "⚡", label: "Discover opportunities\nthat transform" },
  { icon: "🔐", label: "Enterprise-grade\nencryption" },
];

const RIGHT_FEATURES = [
  {
    icon: "🧠",
    title: "Deep Identity Understanding",
    desc: "AI agents learn your goals, habits, and aspirations",
  },
  {
    icon: "🔍",
    title: "Black Swan Discovery",
    desc: "Find unexpected opportunities tailored for your future",
  },
  {
    icon: "📈",
    title: "Personal Growth OS",
    desc: "Track progress, build habits, and become your best self",
  },
  {
    icon: "👥",
    title: "Communities & Mentors",
    desc: "Connect with like-minded people and top mentors",
  },
];

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [activeTab, setActiveTab] = useState<"email" | "magic">("email");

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
      setError(e instanceof Error ? e.message : "Login failed. Please check your credentials.");
    }
  }

  return (
    <div className="min-h-dvh flex" style={{ background: "var(--background)" }}>
      {/* ── Left panel ── */}
      <div className="flex-1 flex flex-col items-center justify-between px-8 py-10 relative">
        {/* Background blobs */}
        <div className="aurora-mesh" aria-hidden>
          <div className="aurora-blob" style={{ width: "50vw", height: "50vw", top: "-20%", left: "-10%", background: "var(--aurora-1)" }} />
          <div className="aurora-blob" style={{ width: "40vw", height: "40vw", bottom: "-15%", right: "-5%", background: "var(--aurora-2)" }} />
        </div>

        {/* Logo */}
        <div className="flex flex-col items-center gap-2 z-10">
          <div className="h-12 w-12 rounded-2xl flex items-center justify-center mb-1"
            style={{ background: "linear-gradient(135deg,#7c3aed,#a855f7)", boxShadow: "0 0 24px rgba(124,58,237,0.4)" }}>
            <svg viewBox="0 0 24 24" className="h-7 w-7 fill-white" aria-label="Swan">
              <path d="M12 2C8.5 2 6 4.5 6 7c0 1.8 1 3.4 2.5 4.3L5 20h14l-3.5-8.7C17 10.4 18 8.8 18 7c0-2.5-2.5-5-6-5zm0 2c2.2 0 4 1.5 4 3 0 1.3-.8 2.4-2 3l-2 .7-2-.7c-1.2-.6-2-1.7-2-3 0-1.5 1.8-3 4-3z" />
            </svg>
          </div>
          <span className="font-display text-xl font-semibold">
            {APP_NAME}<sup className="text-[var(--accent)] text-[10px] ml-0.5">AI</sup>
          </span>
        </div>

        {/* Form card */}
        <div className="w-full max-w-sm z-10">
          <div className="text-center mb-6">
            <h1 className="font-display text-2xl font-bold">Welcome back 👋</h1>
            <p className="text-sm text-[var(--muted)] mt-1">Continue your journey of self-discovery</p>
          </div>

          {/* Tabs */}
          <div className="flex rounded-xl p-1 mb-6" style={{ background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.15)" }}>
            <button
              onClick={() => setActiveTab("email")}
              className="flex-1 py-2 rounded-lg text-xs font-medium transition-all"
              style={activeTab === "email"
                ? { background: "rgba(139,92,246,0.25)", color: "var(--foreground)" }
                : { color: "var(--muted)" }}>
              Email Login
            </button>
            <button
              onClick={() => setActiveTab("magic")}
              className="flex-1 py-2 rounded-lg text-xs font-medium transition-all"
              style={activeTab === "magic"
                ? { background: "rgba(139,92,246,0.25)", color: "var(--foreground)" }
                : { color: "var(--muted)" }}>
              Passwordless (Magic Link)
            </button>
          </div>

          {activeTab === "email" ? (
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">Email address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)]" />
                  <input
                    type="email"
                    autoComplete="email"
                    placeholder="Enter your email"
                    className="bs-input pl-9"
                    {...form.register("email")}
                  />
                </div>
                {form.formState.errors.email && (
                  <p className="text-xs text-[var(--danger)] mt-1">{form.formState.errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)]" />
                  <input
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className="bs-input pl-9 pr-10"
                    {...form.register("password")}
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--foreground)] transition-colors">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {form.formState.errors.password && (
                  <p className="text-xs text-[var(--danger)] mt-1">{form.formState.errors.password.message}</p>
                )}
              </div>

              <div className="flex items-center justify-between">
                <button type="button" onClick={() => setRememberMe(!rememberMe)}
                  className="flex items-center gap-2 text-xs text-[var(--muted)] hover:text-[var(--foreground)] transition-colors">
                  {rememberMe
                    ? <CheckSquare className="h-4 w-4 text-[var(--accent)]" />
                    : <Square className="h-4 w-4" />}
                  Remember me
                </button>
                <button type="button" className="text-xs hover:underline" style={{ color: "var(--accent)" }}>
                  Forgot password?
                </button>
              </div>

              {error && <p className="text-sm text-[var(--danger)] rounded-lg p-2" style={{ background: "rgba(248,113,113,0.1)" }}>{error}</p>}

              <button
                type="submit"
                disabled={form.formState.isSubmitting}
                className="btn-gradient w-full rounded-xl py-3 text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60">
                {form.formState.isSubmitting ? "Signing in…" : <>Log In <ArrowRight className="h-4 w-4" /></>}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">Email address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)]" />
                  <input type="email" placeholder="Enter your email" className="bs-input pl-9" />
                </div>
              </div>
              <button className="btn-gradient w-full rounded-xl py-3 text-sm font-semibold flex items-center justify-center gap-2">
                Send Magic Link <ArrowRight className="h-4 w-4" />
              </button>
              <p className="text-center text-xs text-[var(--muted)]">We&apos;ll email you a secure sign-in link</p>
            </div>
          )}

          {/* Divider */}
          <div className="divider-text my-5 text-xs">or continue with</div>

          <div className="flex gap-2">
            {["Google", "GitHub", "Apple"].map((label) => (
              <button key={label} className="social-btn flex-1 justify-center text-xs">
                <Globe className="h-4 w-4" /> {label}
              </button>
            ))}
          </div>

          <p className="text-center text-xs text-[var(--muted)] mt-5">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="font-medium hover:underline" style={{ color: "var(--accent)" }}>Sign up</Link>
          </p>
        </div>

        {/* Bottom features */}
        <div className="flex flex-wrap justify-center gap-6 z-10">
          {BOTTOM_FEATURES.map((f) => (
            <div key={f.label} className="flex flex-col items-center gap-1.5 text-center">
              <span className="text-xl">{f.icon}</span>
              <p className="text-[10px] text-[var(--muted)] whitespace-pre-line leading-tight">{f.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right panel (desktop only) ── */}
      <div className="hidden lg:flex flex-col justify-center px-14 py-10 relative overflow-hidden"
        style={{
          width: 420,
          background: "rgba(13,13,32,0.8)",
          borderLeft: "1px solid rgba(139,92,246,0.15)",
        }}>
        {/* Swan illustration silhouette area */}
        <div className="absolute bottom-0 left-0 right-0 h-64 opacity-20 flex items-end justify-center">
          <div className="relative h-48 w-48">
            <div className="absolute inset-0 rounded-full" style={{ background: "radial-gradient(circle, rgba(124,58,237,0.4) 0%, transparent 70%)" }} />
            <div className="absolute inset-8 rounded-full" style={{ background: "radial-gradient(circle, rgba(168,85,247,0.3) 0%, transparent 70%)" }} />
          </div>
        </div>

        <div className="relative z-10 space-y-6">
          {RIGHT_FEATURES.map((f) => (
            <div key={f.title} className="flex items-start gap-4">
              <div className="h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0 text-xl"
                style={{ background: "rgba(139,92,246,0.15)" }}>
                {f.icon}
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--foreground)] mb-0.5">{f.title}</p>
                <p className="text-xs text-[var(--muted)] leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<SkeletonBlock className="h-screen w-full" />}>
      <LoginForm />
    </Suspense>
  );
}
