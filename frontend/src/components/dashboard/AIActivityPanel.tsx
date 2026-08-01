"use client";

import { Activity, Clock } from "lucide-react";

interface AIActivityPanelProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  activity: Record<string, any>[];
}

function timeAgo(dateStr: string) {
  if (!dateStr) return "Just now";
  const seconds = Math.floor((new Date().getTime() - new Date(dateStr).getTime()) / 1000);
  if (isNaN(seconds) || seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

export function AIActivityPanel({ activity }: AIActivityPanelProps) {
  if (!activity || activity.length === 0) return null;

  return (
    <div className="rounded-2xl p-4" style={{ background: "rgba(13,13,32,0.65)", border: "1px solid rgba(139,92,246,0.15)" }}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-[#a855f7]" />
          <p className="text-xs font-semibold text-[var(--foreground)]">Agent Activity</p>
        </div>
        <div className="flex h-2 w-2 rounded-full bg-[#34d399] animate-pulse" />
      </div>
      
      <div className="space-y-4 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-[rgba(139,92,246,0.2)] before:to-transparent">
        {activity.slice(0, 5).map((item, idx) => (
            <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
              <div className="flex items-center justify-center w-4 h-4 rounded-full border-2 border-[rgba(139,92,246,0.4)] bg-[#0d0d20] shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-[0_0_8px_rgba(139,92,246,0.4)]" />
              <div className="w-[calc(100%-2.5rem)] md:w-[calc(50%-1.5rem)] p-3 rounded-lg border border-[rgba(139,92,246,0.1)] bg-[rgba(13,13,32,0.5)] shadow hover:bg-[rgba(139,92,246,0.05)] transition-colors">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold text-[#a855f7] uppercase tracking-wider">{item.agent} Agent</span>
                  <span className="text-[9px] text-[var(--muted)] flex items-center gap-1"><Clock className="h-2.5 w-2.5"/> {timeAgo(item.time)}</span>
                </div>
                <p className="text-xs text-[var(--foreground)] leading-tight">{item.action}</p>
              </div>
            </div>
        ))}
      </div>
    </div>
  );
}
