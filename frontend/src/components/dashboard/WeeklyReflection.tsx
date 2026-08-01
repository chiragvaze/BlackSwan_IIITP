"use client";

import { TrendingUp, Target, Calendar } from "lucide-react";

interface WeeklyReflectionProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  report: Record<string, any>;
}

export function WeeklyReflection({ report }: WeeklyReflectionProps) {
  if (!report) return null;

  return (
    <div className="rounded-2xl p-5 mb-5" style={{ background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.2)" }}>
      <div className="flex items-center gap-3 mb-4">
        <div className="h-10 w-10 rounded-xl bg-[var(--accent)] flex items-center justify-center">
          <Calendar className="h-5 w-5 text-white" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-white">Your Weekly AI Reflection</h2>
          <p className="text-xs text-[var(--muted)]">A summary of your growth over the last 7 days.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        <div className="p-3 rounded-xl" style={{ background: "rgba(13,13,32,0.6)" }}>
          <p className="text-[10px] text-[var(--muted)] mb-1">Completed Tasks</p>
          <p className="text-lg font-bold text-white">{report.completed_tasks}</p>
        </div>
        <div className="p-3 rounded-xl" style={{ background: "rgba(13,13,32,0.6)" }}>
          <p className="text-[10px] text-[var(--muted)] mb-1">Growth Trend</p>
          <p className="text-lg font-bold text-[#34d399] flex items-center gap-1">
            <TrendingUp className="h-4 w-4" /> {report.growth_trend}
          </p>
        </div>
        <div className="p-3 rounded-xl" style={{ background: "rgba(13,13,32,0.6)" }}>
          <p className="text-[10px] text-[var(--muted)] mb-1">Best Day</p>
          <p className="text-sm font-bold text-[var(--accent)] mt-1">{report.best_day}</p>
        </div>
        <div className="p-3 rounded-xl" style={{ background: "rgba(13,13,32,0.6)" }}>
          <p className="text-[10px] text-[var(--muted)] mb-1">Top Improvement</p>
          <p className="text-sm font-bold text-[#fbbf24] mt-1">{report.biggest_improvement}</p>
        </div>
      </div>

      <div className="p-3 rounded-xl flex items-start gap-3" style={{ background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.2)" }}>
        <Target className="h-5 w-5 text-[#34d399] flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-xs font-semibold text-white mb-1">AI Suggested Focus for Next Week</p>
          <p className="text-xs text-[var(--muted)]">{report.suggested_focus}</p>
        </div>
      </div>
    </div>
  );
}
