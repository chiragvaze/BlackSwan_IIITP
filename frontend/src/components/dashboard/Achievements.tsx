"use client";

import { motion } from "framer-motion";
import { Award } from "lucide-react";

interface Achievement {
  id: string;
  title: string;
  icon: string;
  description: string;
}

interface AchievementsProps {
  achievements: Achievement[];
}

export function Achievements({ achievements }: AchievementsProps) {
  if (!achievements || achievements.length === 0) return null;

  return (
    <div className="rounded-2xl p-4 mb-5" style={{ background: "rgba(13,13,32,0.65)", border: "1px solid rgba(139,92,246,0.15)" }}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 text-[#fbbf24]" />
          <p className="text-xs font-semibold text-[var(--foreground)]">Unlocked Achievements</p>
        </div>
      </div>
      
      <div className="flex gap-3 overflow-x-auto pb-2">
        {achievements.map((ach, idx) => (
          <motion.div 
            key={ach.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1, type: "spring" }}
            className="flex-shrink-0 flex flex-col items-center justify-center p-3 w-28 rounded-xl bg-[rgba(251,191,36,0.05)] border border-[rgba(251,191,36,0.15)] hover:bg-[rgba(251,191,36,0.1)] transition-colors text-center"
          >
            <div className="text-2xl mb-2 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]">{ach.icon}</div>
            <p className="text-[10px] font-bold text-white leading-tight mb-1">{ach.title}</p>
            <p className="text-[9px] text-[var(--muted)] leading-tight">{ach.description}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
