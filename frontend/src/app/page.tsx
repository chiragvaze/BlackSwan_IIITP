"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { AuroraBackground } from "@/components/common/AuroraBackground";
import { AnimatedButton } from "@/components/common/AnimatedButton";
import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/constants";

export default function LandingPage() {
  const reduce = useReducedMotion();

  return (
    <AuroraBackground>
      <div className="relative flex min-h-dvh flex-col">
        <nav className="flex items-center justify-between px-6 py-5 md:px-10">
          <span className="font-display text-lg font-semibold tracking-tight text-[var(--fg)]">
            {APP_NAME}
          </span>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/register">Get started</Link>
            </Button>
          </div>
        </nav>

        <section className="relative flex flex-1 flex-col items-start justify-center px-6 pb-24 pt-8 md:px-10 lg:px-16">
          <motion.div
            className="pointer-events-none absolute inset-x-0 top-[8%] -z-0 h-[55%] opacity-40"
            aria-hidden
            animate={
              reduce
                ? undefined
                : {
                    backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                  }
            }
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            style={{
              backgroundImage:
                "radial-gradient(ellipse at 20% 40%, var(--accent-glow), transparent 50%), radial-gradient(ellipse at 80% 60%, var(--highlight-glow), transparent 45%)",
              backgroundSize: "200% 200%",
            }}
          />

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-4 inline-flex items-center gap-2 text-xs uppercase tracking-[0.28em] text-[var(--accent)]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Identity OS
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.05 }}
            className="font-display text-[clamp(3.2rem,10vw,7.5rem)] font-semibold leading-[0.92] tracking-[-0.04em]"
          >
            <span className="text-gradient">{APP_NAME}</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.18 }}
            className="mt-6 max-w-xl text-lg text-[var(--muted)] md:text-xl"
          >
            An agentic operating system that aligns who you are today with who you are becoming.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.3 }}
            className="mt-10 flex flex-wrap items-center gap-3"
          >
            <AnimatedButton asChild size="lg">
              <Link href="/register">
                Begin your trajectory
                <ArrowRight className="h-4 w-4" />
              </Link>
            </AnimatedButton>
            <Button asChild variant="outline" size="lg">
              <Link href="/login">I already have an account</Link>
            </Button>
          </motion.div>
        </section>
      </div>
    </AuroraBackground>
  );
}
