"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Mail, Lock, Eye, EyeOff, User, AtSign, ArrowRight,
  Globe, Brain, Zap, TrendingUp, Users,
  CheckSquare, Square,
} from "lucide-react";
import { authApi } from "@/services/api";
import { useAuthStore } from "@/store/auth";
import { APP_NAME } from "@/constants";

const schema = z.object({
  full_name: z.string().min(1, "Name is required"),
  username: z.string().min(2, "Username must be at least 2 characters").optional(),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "At least 8 characters"),
  confirm_password: z.string().min(1, "Please confirm your password"),
  agree_terms: z.boolean().refine((v) => v, "You must agree to the terms"),
}).refine((d) => d.password === d.confirm_password, {
  message: "Passwords don't match",
  path: ["confirm_password"],
});

type FormValues = z.infer<typeof schema>;

const RIGHT_FEATURES = [
  {
    Icon: Brain,
    title: "Deep Identity Understanding",
    desc: "AI agents learn your goals, habits, and aspirations",
    color: "#8b5cf6",
  },
  {
    Icon: Zap,
    title: "Black Swan Discovery",
    desc: "Find unexpected opportunities tailored for your future",
    color: "#7c3aed",
  },
  {
    Icon: TrendingUp,
    title: "Personal Growth OS",
    desc: "Track progress, build habits, and become your best self",
    color: "#a78bfa",
  },
  {
    Icon: Users,
    title: "Communities & Mentors",
    desc: "Connect with like-minded people and top mentors",
    color: "#c4b5fd",
  },
];

export default function RegisterPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      full_name: "",
      username: "",
      email: "",
      password: "",
      confirm_password: "",
      agree_terms: false,
    },
  });

  async function onSubmit(values: FormValues) {
    setError(null);
    try {
      const res = await authApi.register({
        full_name: values.full_name,
        email: values.email,
        password: values.password,
      });
      setAuth(res.user, res.tokens);
      router.replace(res.user.onboarding_completed ? "/dashboard" : "/onboarding");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Registration failed. Please try again.");
    }
  }

  const agreeTerms = form.watch("agree_terms");

  return (
    <div className="min-h-dvh flex" style={{ background: "var(--background)" }}>
      {/* ── Left: Form ── */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 py-10 relative overflow-hidden">
        {/* Background blobs */}
        <div className="aurora-mesh" aria-hidden>
          <div className="aurora-blob" style={{ width: "50vw", height: "50vw", top: "-20%", left: "-10%", background: "var(--aurora-1)" }} />
          <div className="aurora-blob" style={{ width: "40vw", height: "40vw", bottom: "-15%", right: "-5%", background: "var(--aurora-2)" }} />
        </div>

        <div className="w-full max-w-sm z-10">
          {/* Logo */}
          <div className="flex flex-col items-center gap-2 mb-6">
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

          <div className="text-center mb-6">
            <h1 className="font-display text-2xl font-bold">Create your account ✨</h1>
            <p className="text-sm text-[var(--muted)] mt-1">Start your journey to becoming your best self</p>
          </div>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
            {/* Full name + Username row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">Full name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--muted)]" />
                  <input
                    placeholder="Enter your full name"
                    className="bs-input pl-8 text-sm"
                    style={{ padding: "0.5rem 0.75rem 0.5rem 2rem" }}
                    autoComplete="name"
                    {...form.register("full_name")}
                  />
                </div>
                {form.formState.errors.full_name && (
                  <p className="text-[10px] text-[var(--danger)] mt-0.5">{form.formState.errors.full_name.message}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">Username</label>
                <div className="relative">
                  <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--muted)]" />
                  <input
                    placeholder="Choose a username"
                    className="bs-input pl-8 text-sm"
                    style={{ padding: "0.5rem 0.75rem 0.5rem 2rem" }}
                    {...form.register("username")}
                  />
                </div>
              </div>
            </div>

            {/* Email */}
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
                <p className="text-xs text-[var(--danger)] mt-0.5">{form.formState.errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)]" />
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Create a strong password"
                  className="bs-input pl-9 pr-10"
                  {...form.register("password")}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--foreground)] transition-colors">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {form.formState.errors.password && (
                <p className="text-xs text-[var(--danger)] mt-0.5">{form.formState.errors.password.message}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">Confirm password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)]" />
                <input
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Confirm your password"
                  className="bs-input pl-9 pr-10"
                  {...form.register("confirm_password")}
                />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--foreground)] transition-colors">
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {form.formState.errors.confirm_password && (
                <p className="text-xs text-[var(--danger)] mt-0.5">{form.formState.errors.confirm_password.message}</p>
              )}
            </div>

            {/* Terms */}
            <div>
              <button
                type="button"
                onClick={() => form.setValue("agree_terms", !agreeTerms, { shouldValidate: true })}
                className="flex items-start gap-2 text-xs text-[var(--muted)] hover:text-[var(--foreground)] transition-colors text-left">
                {agreeTerms
                  ? <CheckSquare className="h-4 w-4 text-[var(--accent)] flex-shrink-0 mt-0.5" />
                  : <Square className="h-4 w-4 flex-shrink-0 mt-0.5" />}
                <span>
                  I agree to the{" "}
                  <span className="underline cursor-pointer" style={{ color: "var(--accent)" }}>Terms of Service</span>
                  {" "}and{" "}
                  <span className="underline cursor-pointer" style={{ color: "var(--accent)" }}>Privacy Policy</span>
                </span>
              </button>
              {form.formState.errors.agree_terms && (
                <p className="text-xs text-[var(--danger)] mt-0.5">{form.formState.errors.agree_terms.message}</p>
              )}
            </div>

            {error && (
              <p className="text-sm text-[var(--danger)] rounded-lg p-2" style={{ background: "rgba(248,113,113,0.1)" }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={form.formState.isSubmitting}
              className="btn-gradient w-full rounded-xl py-3 text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60">
              {form.formState.isSubmitting ? "Creating account…" : <>Sign Up <ArrowRight className="h-4 w-4" /></>}
            </button>
          </form>

          {/* Divider */}
          <div className="divider-text my-4 text-xs">or continue with</div>

          <div className="flex gap-2">
            {["Google", "GitHub", "Apple"].map((label) => (
              <button key={label} className="social-btn flex-1 justify-center text-xs">
                <Globe className="h-4 w-4" /> {label}
              </button>
            ))}
          </div>

          <p className="text-center text-xs text-[var(--muted)] mt-4">
            Already have an account?{" "}
            <Link href="/login" className="font-medium hover:underline" style={{ color: "var(--accent)" }}>Log in</Link>
          </p>
        </div>
      </div>

      {/* ── Right panel: feature highlights ── */}
      <div className="hidden lg:flex flex-col justify-center px-14 py-10 relative overflow-hidden"
        style={{
          width: 400,
          background: "rgba(13,13,32,0.8)",
          borderLeft: "1px solid rgba(139,92,246,0.15)",
        }}>
        <div className="absolute bottom-0 left-0 right-0 h-64 opacity-15 flex items-end justify-center">
          <div className="h-48 w-48 rounded-full" style={{ background: "radial-gradient(circle, rgba(124,58,237,0.5) 0%, transparent 70%)" }} />
        </div>

        <div className="relative z-10 space-y-7">
          <div className="mb-6">
            <h2 className="font-display text-xl font-bold text-[var(--foreground)] mb-2">
              Why choose {APP_NAME}?
            </h2>
            <p className="text-sm text-[var(--muted)]">The AI system that grows with you.</p>
          </div>
          {RIGHT_FEATURES.map((f) => (
            <div key={f.title} className="flex items-start gap-4">
              <div className="h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: `${f.color}20` }}>
                <f.Icon className="h-5 w-5" style={{ color: f.color }} />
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
