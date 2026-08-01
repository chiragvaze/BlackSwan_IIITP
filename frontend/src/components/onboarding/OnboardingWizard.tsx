"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, CheckCircle2, X, MessageCircle } from "lucide-react";
import { useOnboarding } from "@/features/identity/hooks";

const schema = z.object({
  dream_career: z.string().min(2, "Required"),
  aspiration_5y: z.string().min(2, "Required"),
  aspiration_10y: z.string().optional(),
  impact: z.string().optional(),
  goals: z.string().min(2, "Add at least one goal"),
  interests: z.string().min(2, "Add interests"),
  skills: z.string().optional(),
  skill_levels: z.string().optional(),
  achievements: z.string().optional(),
  learning_style: z.string().min(1),
  daily_time: z.string().optional(),
  difficulty: z.string().optional(),
  current_habits: z.string().min(1, "Add habits"),
  consistency: z.coerce.number().min(1).max(5).optional(),
  daily_available_time_minutes: z.coerce.number().min(15).max(720).optional(),
  motivation_level: z.coerce.number().min(1).max(10).optional(),
  weaknesses: z.string().min(1, "Add weaknesses"),
  strengths: z.string().min(1, "Add strengths"),
  environment: z.string().optional(),
  challenges: z.string().optional(),
  personal_values: z.string().optional(),
  personality: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

const STEPS = [
  { key: "welcome", title: "Welcome", subtitle: "Let's get started", emoji: "👋" },
  { key: "aspirations", title: "Your Aspirations", subtitle: "Think long-term. Where do you see yourself in the future?", emoji: "✨" },
  { key: "interests", title: "Interests & Passions", subtitle: "Select the topics and activities you genuinely enjoy.", emoji: "❤️" },
  { key: "skills", title: "Skills & Background", subtitle: "This helps us personalize recommendations for your level.", emoji: "</>" },
  { key: "habits", title: "Habits & Routine", subtitle: "Your habits shape your growth. Be honest!", emoji: "⏰" },
  { key: "learning", title: "Learning Style", subtitle: "We'll curate content you learn best from.", emoji: "📚" },
  { key: "environment", title: "Your Environment & Goals Support", subtitle: "Help us understand your context better.", emoji: "🌍" },
  { key: "review", title: "Review & Confirm", subtitle: "Almost done! Review your profile.", emoji: "✅" },
];

const INTEREST_OPTIONS = [
  "Artificial Intelligence", "Web Development", "Entrepreneurship",
  "Design", "Productivity", "Finance",
  "Psychology", "Writing", "Gaming",
  "Fitness", "Music", "Other",
];

const SKILL_ITEMS = [
  { name: "Programming", levels: ["Beginner", "Intermediate", "Advanced"] },
  { name: "Machine Learning", levels: ["Beginner", "Intermediate", "Advanced"] },
  { name: "Web Development", levels: ["Beginner", "Intermediate", "Advanced"] },
  { name: "UI/UX Design", levels: ["Beginner", "Intermediate", "Advanced"] },
  { name: "Public Speaking", levels: ["Beginner", "Intermediate", "Advanced"] },
  { name: "Project Management", levels: ["Beginner", "Intermediate", "Advanced"] },
];

const CHALLENGE_CHIPS = ["Procrastination", "Distractions", "Lack of Guidance", "Consistency", "Time Management", "Motivation", "Others"];

function splitList(value?: string) {
  if (!value?.trim()) return [];
  return value.split(/[,|\n]/).map((s) => s.trim()).filter(Boolean);
}

export function OnboardingWizard() {
  const router = useRouter();
  const mutation = useOnboarding();
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [selectedChallenges, setSelectedChallenges] = useState<string[]>([]);
  const [skillLevels, setSkillLevels] = useState<Record<string, string>>({
    "Programming": "Intermediate",
    "Machine Learning": "Intermediate",
    "Web Development": "Advanced",
    "UI/UX Design": "Beginner",
    "Public Speaking": "Intermediate",
    "Project Management": "Beginner",
  });
  const [dailyTime, setDailyTime] = useState("1-2 hours");
  const [difficulty, setDifficulty] = useState("Intermediate");
  const [consistency, setConsistency] = useState(4);
  const [learnThrough, setLearnThrough] = useState<string[]>(["Videos"]);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      dream_career: "", aspiration_5y: "", aspiration_10y: "", impact: "",
      goals: "", interests: "", skills: "", skill_levels: "", achievements: "",
      learning_style: "project_based", daily_time: "1-2 hours", difficulty: "Intermediate",
      current_habits: "", consistency: 4,
      daily_available_time_minutes: 90, motivation_level: 7,
      weaknesses: "", strengths: "", environment: "", challenges: "", personal_values: "", personality: "",
    },
    mode: "onChange",
  });

  const progress = ((step + 1) / STEPS.length) * 100;

  async function next() {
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
        interests: [...selectedInterests, ...splitList(values.interests)],
        learning_style: values.learning_style,
        current_habits: splitList(values.current_habits),
        weaknesses: splitList(values.weaknesses),
        strengths: splitList(values.strengths),
        daily_available_time_minutes: values.daily_available_time_minutes ?? 90,
        motivation_level: values.motivation_level ?? 7,
        aspirations: [values.aspiration_5y, values.aspiration_10y].filter(Boolean) as string[],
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
    <div className="min-h-dvh flex" style={{ background: "var(--background)" }}>
      {/* ── Left sidebar: step list ── */}
      <div className="hidden lg:flex flex-col w-60 flex-shrink-0 py-8 px-5 relative overflow-hidden"
        style={{ background: "rgba(10,8,28,0.9)", borderRight: "1px solid rgba(139,92,246,0.15)" }}>
        {/* Logo */}
        <div className="flex items-center gap-2.5 mb-8">
          <div className="h-8 w-8 rounded-xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg,#7c3aed,#a855f7)" }}>
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-white">
              <path d="M12 2C8.5 2 6 4.5 6 7c0 1.8 1 3.4 2.5 4.3L5 20h14l-3.5-8.7C17 10.4 18 8.8 18 7c0-2.5-2.5-5-6-5zm0 2c2.2 0 4 1.5 4 3 0 1.3-.8 2.4-2 3l-2 .7-2-.7c-1.2-.6-2-1.7-2-3 0-1.5 1.8-3 4-3z" />
            </svg>
          </div>
          <span className="font-display text-base font-semibold">BlackSwan</span>
        </div>

        <div className="mb-4">
          <p className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wide mb-2">Onboarding Progress</p>
          <div className="h-1 rounded-full overflow-hidden" style={{ background: "rgba(139,92,246,0.15)" }}>
            <div className="h-full rounded-full transition-all duration-500"
              style={{ width: `${progress}%`, background: "linear-gradient(90deg,#7c3aed,#a855f7)" }} />
          </div>
        </div>

        <nav className="flex flex-col gap-1 flex-1">
          {STEPS.map((s, i) => {
            const done = i < step;
            const active = i === step;
            return (
              <button key={s.key}
                onClick={() => i < step && setStep(i)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all ${
                  active ? "bg-[rgba(139,92,246,0.18)]" : done ? "opacity-80" : "opacity-50"
                } ${i < step ? "cursor-pointer" : "cursor-default"}`}>
                <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                  done ? "bg-[var(--success)] text-white" : active ? "bg-[var(--accent)] text-white" : "border border-[var(--glass-border)] text-[var(--muted)]"
                }`}>
                  {done ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
                </div>
                <span className={`text-xs font-medium ${active ? "text-[var(--foreground)]" : "text-[var(--muted)]"}`}>
                  {s.title}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="mt-4 rounded-xl p-3" style={{ background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.15)" }}>
          <p className="text-[10px] text-[var(--muted)] leading-relaxed mb-2">
            This helps BlackSwan understand you deeply and curate what truly matters.
          </p>
          <button className="flex items-center gap-1.5 text-[10px] font-medium" style={{ color: "var(--accent)" }}>
            <MessageCircle className="h-3 w-3" /> Need help? Chat with us
          </button>
        </div>

        {/* Swan illustration */}
        <div className="absolute bottom-0 left-0 right-0 h-40 opacity-10 flex items-end justify-center overflow-hidden">
          <div className="h-32 w-32 rounded-full" style={{ background: "radial-gradient(circle, rgba(124,58,237,0.6) 0%, transparent 70%)" }} />
        </div>
      </div>

      {/* ── Right: step content ── */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-10 overflow-y-auto">
        <div className="w-full max-w-2xl">
          {/* Step header */}
          <div className="mb-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--muted)] mb-1">
              Step {step + 1} of {STEPS.length}
            </p>
            {/* Progress bar (mobile) */}
            <div className="h-0.5 rounded-full overflow-hidden mb-4 lg:hidden" style={{ background: "rgba(139,92,246,0.15)" }}>
              <div className="h-full rounded-full transition-all duration-500"
                style={{ width: `${progress}%`, background: "linear-gradient(90deg,#7c3aed,#a855f7)" }} />
            </div>
            <h1 className="font-display text-2xl font-bold">
              {STEPS[step].emoji} {STEPS[step].title}
            </h1>
            <p className="text-sm text-[var(--muted)] mt-1">{STEPS[step].subtitle}</p>
          </div>

          {/* Step content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={STEPS[step].key}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.25 }}
              className="space-y-5">
              {/* ── Step 0: Welcome ── */}
              {step === 0 && (
                <div className="space-y-4">
                  <div className="rounded-2xl p-6 text-center"
                    style={{ background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.18)" }}>
                    <div className="text-5xl mb-4">🦢</div>
                    <h2 className="font-display text-xl font-bold mb-2">Welcome to BlackSwan!</h2>
                    <p className="text-sm text-[var(--muted)] max-w-md mx-auto leading-relaxed">
                      We&apos;ll ask you a few questions to understand your identity, goals, and growth style. This helps us curate the most relevant opportunities and resources for you.
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">What&apos;s your dream career or role?</label>
                    <input
                      className="bs-input"
                      placeholder="e.g. AI Engineer, Product Manager, Entrepreneur…"
                      {...form.register("dream_career")}
                    />
                    {form.formState.errors.dream_career && (
                      <p className="text-xs text-[var(--danger)] mt-1">{form.formState.errors.dream_career.message}</p>
                    )}
                  </div>
                </div>
              )}

              {/* ── Step 1: Aspirations ── */}
              {step === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">
                      Where do you see yourself in 5 years?
                    </label>
                    <textarea className="bs-input min-h-[90px] resize-none"
                      placeholder="I want to become an AI entrepreneur and build products that solve real-world problems."
                      maxLength={200}
                      {...form.register("aspiration_5y")} />
                    <p className="text-[10px] text-[var(--muted)] text-right mt-1">
                      {form.watch("aspiration_5y")?.length ?? 0}/200
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">
                      Where do you see yourself in 10 years?
                    </label>
                    <textarea className="bs-input min-h-[90px] resize-none"
                      placeholder="Leading my own tech company and helping thousands of people through technology."
                      {...form.register("aspiration_10y")} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">
                      What kind of impact do you want to create?
                    </label>
                    <textarea className="bs-input min-h-[80px] resize-none"
                      placeholder="I want to make education more accessible using AI…"
                      {...form.register("impact")} />
                  </div>
                </div>
              )}

              {/* ── Step 2: Interests ── */}
              {step === 2 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[var(--muted)] mb-3">
                      Choose your interests (Select all that apply)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {INTEREST_OPTIONS.map((interest) => {
                        const selected = selectedInterests.includes(interest);
                        return (
                          <button
                            key={interest}
                            type="button"
                            onClick={() =>
                              setSelectedInterests((prev) =>
                                selected ? prev.filter((i) => i !== interest) : [...prev, interest]
                              )
                            }
                            className="rounded-xl px-4 py-2 text-sm font-medium transition-all"
                            style={selected
                              ? { background: "rgba(139,92,246,0.25)", border: "1px solid var(--accent)", color: "var(--accent-secondary)" }
                              : { background: "rgba(13,13,32,0.5)", border: "1px solid rgba(139,92,246,0.2)", color: "var(--muted)" }}>
                            {interest}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">
                      Anything else you love?
                    </label>
                    <textarea className="bs-input min-h-[80px] resize-none"
                      placeholder="Reading, Space, Tech podcasts, Indie hacking…"
                      {...form.register("interests")} />
                  </div>
                </div>
              )}

              {/* ── Step 3: Skills ── */}
              {step === 3 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[var(--muted)] mb-3">Rate your skills</label>
                    <div className="space-y-2">
                      {SKILL_ITEMS.map((skill) => (
                        <div key={skill.name} className="flex items-center gap-3 rounded-xl p-3"
                          style={{ background: "rgba(13,13,32,0.5)", border: "1px solid rgba(139,92,246,0.12)" }}>
                          <div className="h-6 w-6 rounded-lg flex items-center justify-center flex-shrink-0"
                            style={{ background: "rgba(139,92,246,0.15)" }}>
                            <span className="text-xs">⚡</span>
                          </div>
                          <span className="flex-1 text-sm text-[var(--foreground)]">{skill.name}</span>
                          <select
                            value={skillLevels[skill.name]}
                            onChange={(e) => setSkillLevels((prev) => ({ ...prev, [skill.name]: e.target.value }))}
                            className="text-xs rounded-lg px-3 py-1.5 outline-none"
                            style={{
                              background: "rgba(139,92,246,0.1)",
                              border: "1px solid rgba(139,92,246,0.2)",
                              color: "var(--foreground)",
                            }}>
                            {skill.levels.map((l) => <option key={l} value={l}>{l}</option>)}
                          </select>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">Share your achievements (optional)</label>
                    <textarea className="bs-input min-h-[80px] resize-none"
                      placeholder="Won college hackathon 2024, Built 3 full-stack projects, Contributor at open-source projects."
                      {...form.register("achievements")} />
                  </div>
                </div>
              )}

              {/* ── Step 4: Habits ── */}
              {step === 4 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">
                      Describe your current habits & routine
                    </label>
                    <textarea className="bs-input min-h-[100px] resize-none"
                      placeholder="Morning workout, read for 30 min, code in the evening…"
                      {...form.register("current_habits")} />
                    {form.formState.errors.current_habits && (
                      <p className="text-xs text-[var(--danger)] mt-1">{form.formState.errors.current_habits.message}</p>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">Daily available time (minutes)</label>
                      <input type="number" min={15} max={720} className="bs-input"
                        {...form.register("daily_available_time_minutes")} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">Motivation level (1–10)</label>
                      <input type="number" min={1} max={10} className="bs-input"
                        {...form.register("motivation_level")} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--muted)] mb-2">How consistent would you say you are?</label>
                    <div className="flex gap-3">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button key={n} type="button" onClick={() => setConsistency(n)}
                          className="h-10 w-10 rounded-full flex items-center justify-center text-xl transition-all"
                          style={consistency === n
                            ? { background: "rgba(139,92,246,0.25)", border: "1px solid var(--accent)" }
                            : { background: "rgba(13,13,32,0.5)", border: "1px solid rgba(139,92,246,0.15)" }}>
                          {["😞", "😐", "🙂", "😊", "😁"][n - 1]}
                        </button>
                      ))}
                    </div>
                    <p className="text-[10px] text-[var(--muted)] mt-1">
                      {["Not consistent", "Somewhat", "Average", "Consistent", "Very Consistent"][consistency - 1]}
                    </p>
                  </div>
                </div>
              )}

              {/* ── Step 5: Learning Style ── */}
              {step === 5 && (
                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-medium text-[var(--muted)] mb-3">
                      I learn best through (Select all that apply)
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { label: "Videos", sub: "YouTube, Lectures", icon: "🎥" },
                        { label: "Books", sub: "Reading & Text", icon: "📚" },
                        { label: "Hands-on Projects", sub: "Building things", icon: "🔨" },
                        { label: "Articles", sub: "Blogs & Long reads", icon: "📰" },
                        { label: "Podcasts", sub: "Audio learning", icon: "🎧" },
                        { label: "Courses", sub: "Structured learning", icon: "🎓" },
                      ].map((item) => {
                        const selected = learnThrough.includes(item.label);
                        return (
                          <button key={item.label} type="button"
                            onClick={() =>
                              setLearnThrough((prev) =>
                                selected ? prev.filter((i) => i !== item.label) : [...prev, item.label]
                              )
                            }
                            className="flex items-center gap-3 rounded-xl p-3 text-left transition-all"
                            style={selected
                              ? { background: "rgba(139,92,246,0.2)", border: "1px solid var(--accent)" }
                              : { background: "rgba(13,13,32,0.5)", border: "1px solid rgba(139,92,246,0.15)" }}>
                            <span className="text-xl">{item.icon}</span>
                            <div>
                              <p className="text-sm font-medium text-[var(--foreground)]">{item.label}</p>
                              <p className="text-[10px] text-[var(--muted)]">{item.sub}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--muted)] mb-2">
                      How much time can you dedicate to learning daily?
                    </label>
                    <div className="flex gap-2 flex-wrap">
                      {["< 30 mins", "30-60 mins", "1-2 hours", "2+ hours"].map((t) => (
                        <button key={t} type="button" onClick={() => setDailyTime(t)}
                          className="rounded-xl px-4 py-2 text-sm transition-all"
                          style={dailyTime === t
                            ? { background: "rgba(139,92,246,0.25)", border: "1px solid var(--accent)", color: "var(--accent-secondary)" }
                            : { background: "rgba(13,13,32,0.5)", border: "1px solid rgba(139,92,246,0.2)", color: "var(--muted)" }}>
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--muted)] mb-2">
                      Preferred difficulty level for new content
                    </label>
                    <div className="flex gap-2">
                      {["Beginner", "Intermediate", "Advanced"].map((d) => (
                        <button key={d} type="button" onClick={() => setDifficulty(d)}
                          className="flex-1 rounded-xl py-2 text-sm transition-all"
                          style={difficulty === d
                            ? { background: "rgba(139,92,246,0.25)", border: "1px solid var(--accent)", color: "var(--accent-secondary)" }
                            : { background: "rgba(13,13,32,0.5)", border: "1px solid rgba(139,92,246,0.2)", color: "var(--muted)" }}>
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ── Step 6: Environment ── */}
              {step === 6 && (
                <div className="space-y-4">
                  {[
                    { label: "What describes you best?", options: ["High School Student", "College Student", "Working Professional", "Entrepreneur", "Freelancer"], field: "environment" as const },
                  ].map(({ label, options, field }) => (
                    <div key={field}>
                      <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">{label}</label>
                      <select className="bs-input" {...form.register(field)}>
                        {options.map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    </div>
                  ))}
                  <div>
                    <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">
                      What challenges do you face most? (Select up to 3)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {CHALLENGE_CHIPS.map((c) => {
                        const sel = selectedChallenges.includes(c);
                        return (
                          <button key={c} type="button"
                            onClick={() =>
                              setSelectedChallenges((prev) =>
                                sel ? prev.filter((x) => x !== c)
                                    : prev.length < 3 ? [...prev, c] : prev
                              )
                            }
                            className="rounded-xl px-3 py-1.5 text-xs font-medium transition-all flex items-center gap-1"
                            style={sel
                              ? { background: "rgba(139,92,246,0.25)", border: "1px solid var(--accent)", color: "var(--accent-secondary)" }
                              : { background: "rgba(13,13,32,0.5)", border: "1px solid rgba(139,92,246,0.2)", color: "var(--muted)" }}>
                            {c}
                            {sel && <X className="h-3 w-3" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">Your strengths</label>
                      <textarea className="bs-input min-h-[80px] resize-none"
                        placeholder="Fast learning, communication…"
                        {...form.register("strengths")} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">Your weaknesses</label>
                      <textarea className="bs-input min-h-[80px] resize-none"
                        placeholder="Procrastination, context switching…"
                        {...form.register("weaknesses")} />
                    </div>
                  </div>
                </div>
              )}

              {/* ── Step 7: Review ── */}
              {step === 7 && (
                <div className="space-y-4">
                  <div className="rounded-2xl p-5 space-y-3"
                    style={{ background: "rgba(139,92,246,0.06)", border: "1px solid rgba(139,92,246,0.18)" }}>
                    {[
                      { label: "Dream Career", value: form.watch("dream_career") },
                      { label: "Aspirations (5yr)", value: form.watch("aspiration_5y") },
                      { label: "Interests", value: selectedInterests.join(", ") || form.watch("interests") },
                      { label: "Challenges", value: selectedChallenges.join(", ") || "—" },
                      { label: "Learning Via", value: learnThrough.join(", ") },
                      { label: "Daily Study Time", value: dailyTime },
                      { label: "Difficulty Preference", value: difficulty },
                    ].map(({ label, value }) => (
                      <div key={label} className="flex gap-3">
                        <span className="text-xs font-medium text-[var(--muted)] w-36 flex-shrink-0">{label}:</span>
                        <span className="text-xs text-[var(--foreground)] flex-1">{value || "—"}</span>
                      </div>
                    ))}
                  </div>
                  {error && (
                    <p className="text-sm text-[var(--danger)] rounded-lg p-3"
                      style={{ background: "rgba(248,113,113,0.1)" }}>{error}</p>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation buttons */}
          <div className="flex items-center justify-between gap-3 mt-8">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium text-[var(--muted)] hover:text-[var(--foreground)] transition-colors disabled:opacity-40"
              style={{ background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.15)" }}>
              <ArrowLeft className="h-4 w-4" /> Back
            </button>

            <button
              type="button"
              onClick={() => void next()}
              disabled={mutation.isPending}
              className="btn-gradient rounded-xl px-6 py-2.5 text-sm font-semibold flex items-center gap-2 disabled:opacity-60">
              {step === STEPS.length - 1
                ? mutation.isPending ? "Saving…" : "Enter BlackSwan →"
                : <>Continue <ArrowRight className="h-4 w-4" /></>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
