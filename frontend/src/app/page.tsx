"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Brain,
  Zap,
  TrendingUp,
  Users,
  Star,
  Moon,
  Play,
  CheckCircle2,
} from "lucide-react";
import { APP_NAME, FEATURE_CARDS, STATS } from "@/constants";
import { BlackSwanAnimatedLogo } from "@/components/common/BlackSwanAnimatedLogo";

const iconMap: Record<string, React.ElementType> = {
  Brain,
  Zap,
  TrendingUp,
  Users,
};



export default function LandingPage() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-hidden" style={{ background: "var(--background)" }}>
      {/* Background blobs */}
      <div className="aurora-mesh" aria-hidden>
        <div className="aurora-blob aurora-blob-1" />
        <div className="aurora-blob aurora-blob-2" />
        <div className="aurora-blob aurora-blob-3" />
        <div className="mesh-grid" />
      </div>

      {/* ── NAV ── */}
      <nav className="relative z-20 flex items-center justify-between px-6 py-4 md:px-10 border-b border-[var(--glass-border)]"
        style={{ background: "rgba(6,6,18,0.85)", backdropFilter: "blur(12px)" }}>
        <Link href="/" className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/swan-logo.png" alt="BlackSwan" className="h-8 w-8 rounded-full object-cover" style={{ boxShadow: "0 0 12px rgba(212,175,55,0.3)" }} />
          <span className="font-display font-semibold text-lg tracking-tight">
            {APP_NAME}<sup className="text-[var(--accent)] text-[10px] ml-0.5">AI</sup>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {["Features", "How it Works", "Pricing", "About"].map((item) => (
            <Link key={item} href="#" className="text-sm text-[var(--muted)] hover:text-[var(--foreground)] transition-colors">
              {item}
            </Link>
          ))}
          <div className="relative group">
            <button className="text-sm text-[var(--muted)] hover:text-[var(--foreground)] transition-colors flex items-center gap-1">
              For You <span className="text-xs">▾</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="p-2 rounded-xl border border-[var(--glass-border)] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
            style={{ background: "rgba(139,92,246,0.08)" }}>
            <Moon className="h-4 w-4" />
          </button>
          <Link href="/register"
            className="btn-gradient rounded-xl px-5 py-2 text-sm font-medium flex items-center gap-2">
            Get Started
          </Link>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="relative z-10 flex flex-col lg:flex-row items-center gap-12 px-6 pt-16 pb-20 md:px-10 lg:px-14 max-w-[1400px] mx-auto w-full">
        {/* Left content */}
        <motion.div
          className="flex-1 min-w-0"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}>
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--glass-border)] px-3 py-1 mb-6"
            style={{ background: "rgba(139,92,246,0.1)" }}>
            <div className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
            <span className="text-xs font-medium tracking-[0.15em] uppercase text-[var(--accent-secondary)]">
              AI Curator for your evolving self
            </span>
          </div>

          <h1 className="font-display text-[clamp(2.8rem,6vw,4.5rem)] font-bold leading-[1.05] tracking-[-0.03em] mb-6">
            <span className="text-gradient-hero">Discover</span>{" "}
            <span className="text-[var(--foreground)]">Opportunities.</span>
            <br />
            <span className="text-[var(--foreground)]">Become Your Best Self.</span>
          </h1>

          <p className="text-[var(--muted)] text-lg max-w-lg leading-relaxed mb-10">
            {APP_NAME} is your AI-powered curator that understands your goals, habits, and identity—and continuously discovers the most relevant knowledge, opportunities, and experiences to help you grow beyond limits.
          </p>

          <div className="flex flex-wrap items-center gap-3 mb-10">
            <Link href="/register"
              className="btn-gradient rounded-xl px-6 py-3 font-medium flex items-center gap-2 text-sm">
              Start Your Journey <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/login"
              className="flex items-center gap-2 rounded-xl border border-[var(--glass-border)] px-6 py-3 text-sm font-medium transition-colors hover:bg-[var(--sidebar-hover)]"
              style={{ background: "rgba(139,92,246,0.06)" }}>
              <Play className="h-4 w-4 fill-current" />
              See How It Works
            </Link>
          </div>

          {/* Social proof */}
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-8 w-8 rounded-full border-2 border-[var(--background)] flex items-center justify-center text-xs font-bold text-white"
                  style={{ background: `hsl(${260 + i * 15}, 70%, ${40 + i * 5}%)` }}>
                  {String.fromCharCode(64 + i)}
                </div>
              ))}
            </div>
            <div>
              <div className="flex items-center gap-0.5 mb-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-[#fbbf24] text-[#fbbf24]" />
                ))}
              </div>
              <p className="text-xs text-[var(--muted)]">Trusted by <strong className="text-[var(--foreground)]">10,000+</strong> growth seekers</p>
            </div>
          </div>
        </motion.div>

        {/* Right: Identity Graph Visual */}
        <motion.div
          className="flex-1 min-w-0 flex flex-col gap-4"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}>
          <BlackSwanAnimatedLogo />

          {/* Today's Black Swan Discovery */}
          <div className="rounded-2xl p-4" style={{
            background: "rgba(13,13,32,0.6)",
            border: "1px solid rgba(139,92,246,0.2)",
          }}>
            <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[var(--muted)] mb-3">Today&apos;s Black Swan Discovery</p>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: "rgba(139,92,246,0.2)" }}>
                <Zap className="h-5 w-5 text-[var(--accent)]" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="badge-high-impact">High Impact</span>
                </div>
                <p className="text-sm font-semibold text-[var(--foreground)] truncate">AI + Healthcare Hackathon</p>
                <p className="text-xs text-[var(--muted)]">Pune, India · 3 days left to register</p>
              </div>
              <button className="btn-gradient rounded-lg px-3 py-1.5 text-xs font-medium flex items-center gap-1 flex-shrink-0">
                View <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── FEATURE CARDS ── */}
      <section className="relative z-10 px-6 pb-16 md:px-10 lg:px-14 max-w-[1400px] mx-auto w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURE_CARDS.map((card, i) => {
            const Icon = iconMap[card.icon] ?? Brain;
            return (
              <motion.div key={card.title}
                className="rounded-2xl p-5 group"
                style={{
                  background: "rgba(13,13,32,0.55)",
                  border: "1px solid rgba(139,92,246,0.15)",
                }}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i, duration: 0.5 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}>
                <div className="h-10 w-10 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: `${card.color}22` }}>
                  <Icon className="h-5 w-5" style={{ color: card.color }} />
                </div>
                <h3 className="font-semibold text-sm text-[var(--foreground)] mb-2">{card.title}</h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed mb-3">{card.description}</p>
                <button className="text-xs flex items-center gap-1 transition-colors" style={{ color: card.color }}>
                  Learn more <ArrowRight className="h-3 w-3" />
                </button>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section className="relative z-10 px-6 pb-20 md:px-10 lg:px-14 max-w-[1400px] mx-auto w-full">
        <div className="rounded-2xl p-6 flex flex-wrap items-center justify-between gap-6"
          style={{ background: "rgba(13,13,32,0.55)", border: "1px solid rgba(139,92,246,0.15)" }}>
          {STATS.map((stat, i) => (
            <div key={i} className="text-center min-w-[100px]">
              <p className="font-display text-3xl font-bold text-gradient mb-1">{stat.value}</p>
              <p className="text-xs text-[var(--muted)]">{stat.label}</p>
            </div>
          ))}
          <div className="flex items-start gap-3 max-w-xs">
            <div className="text-4xl text-[var(--accent)] font-display font-bold opacity-40 leading-none mt-1">&ldquo;</div>
            <p className="text-sm text-[var(--muted)] italic leading-relaxed">
              {APP_NAME} doesn&apos;t just recommend, it transforms your life.
            </p>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="relative z-10 border-t border-[var(--glass-border)] px-6 py-6 md:px-10">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 max-w-[1400px] mx-auto">
          <div className="flex items-center gap-4 text-xs text-[var(--muted)]">
            <CheckCircle2 className="h-4 w-4 text-[var(--success)]" />
            <span>Your data is private and secure</span>
            <Brain className="h-4 w-4 text-[var(--accent)]" />
            <span>AI that understands you deeply</span>
          </div>
          <p className="text-xs text-[var(--muted)]">
            © 2024 {APP_NAME}. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
