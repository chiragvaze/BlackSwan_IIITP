"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/common/GlassCard";
import { AnimatedButton } from "@/components/common/AnimatedButton";
import { SkeletonBlock } from "@/components/common/LoadingSkeleton";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useMounted } from "@/hooks/useMounted";
import { useSettings, useUpdateSettings } from "@/hooks/useSettings";
import { pageTransition } from "@/animations/variants";

export default function SettingsPage() {
  const mounted = useMounted();
  const { theme, setTheme } = useTheme();
  const { data, isLoading } = useSettings();
  const update = useUpdateSettings();
  const [notifications, setNotifications] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!data) return;
    setNotifications(data.notifications_enabled ?? true);
    setReducedMotion(data.reduced_motion ?? false);
    if (data.theme === "light" || data.theme === "dark" || data.theme === "system") {
      setTheme(data.theme);
    }
  }, [data, setTheme]);

  async function save() {
    setSaved(false);
    await update.mutateAsync({
      theme: (theme as "dark" | "light" | "system") || "dark",
      notifications_enabled: notifications,
      reduced_motion: reducedMotion,
    });
    setSaved(true);
  }

  if (!mounted || isLoading) {
    return <SkeletonBlock className="h-64 max-w-xl" />;
  }

  return (
    <motion.div
      className="mx-auto max-w-xl space-y-6"
      initial={pageTransition.initial}
      animate={pageTransition.animate}
      transition={pageTransition.transition}
    >
      <div>
        <h1 className="font-display text-3xl tracking-tight">Settings</h1>
        <p className="mt-1 text-[var(--muted)]">
          Theme, motion, and notification preferences.
        </p>
      </div>

      <GlassCard className="space-y-6" hover={false}>
        <div className="flex items-center justify-between gap-4">
          <div>
            <Label>Dark mode</Label>
            <p className="text-xs text-[var(--muted)]">Default OS atmosphere</p>
          </div>
          <Switch
            checked={theme === "dark"}
            onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <Label>Notifications</Label>
            <p className="text-xs text-[var(--muted)]">Mission and streak reminders</p>
          </div>
          <Switch checked={notifications} onCheckedChange={setNotifications} />
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <Label>Reduced motion</Label>
            <p className="text-xs text-[var(--muted)]">Prefer calmer transitions</p>
          </div>
          <Switch checked={reducedMotion} onCheckedChange={setReducedMotion} />
        </div>

        <AnimatedButton onClick={() => void save()} disabled={update.isPending}>
          {update.isPending ? "Saving…" : "Save preferences"}
        </AnimatedButton>
        {saved ? <p className="text-sm text-[var(--success)]">Preferences saved.</p> : null}
      </GlassCard>
    </motion.div>
  );
}
