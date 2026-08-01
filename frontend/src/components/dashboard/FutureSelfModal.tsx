"use client";

import { motion } from "framer-motion";
import { X, Calendar, TrendingUp, Sparkles, CheckCircle2 } from "lucide-react";

interface FuturePrediction {
  title: string;
  description: string;
  status: "on_track" | "projected" | "at_risk";
}

interface FutureSelfModalProps {
  predictions: Record<string, FuturePrediction>;
  onClose: () => void;
}

export function FutureSelfModal({ predictions, onClose }: FutureSelfModalProps) {
  const timeframes = [
    { key: "1_month", label: "1 Month" },
    { key: "3_months", label: "3 Months" },
    { key: "6_months", label: "6 Months" },
    { key: "12_months", label: "12 Months" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 10 }} 
        animate={{ scale: 1, opacity: 1, y: 0 }} 
        exit={{ scale: 0.95, opacity: 0, y: 10 }}
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl p-6 shadow-2xl flex flex-col gap-6"
        style={{ background: "#0d0d20", border: "1px solid rgba(139,92,246,0.3)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-full bg-[rgba(255,255,255,0.05)] text-[var(--muted)] hover:text-white hover:bg-[rgba(255,255,255,0.1)] transition-colors">
          <X className="h-5 w-5" />
        </button>

        <div className="text-center mb-4">
          <div className="mx-auto h-12 w-12 rounded-2xl flex items-center justify-center mb-3" style={{ background: "rgba(139,92,246,0.2)", border: "1px solid rgba(139,92,246,0.4)" }}>
            <Sparkles className="h-6 w-6 text-[#a855f7]" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Meet Your Future Self</h2>
          <p className="text-sm text-[var(--muted)]">Based on your current habits, goals, and learning consistency, here is your projected growth trajectory.</p>
        </div>

        <div className="relative pl-6 border-l-2 border-[rgba(139,92,246,0.2)] ml-4 space-y-8">
          {timeframes.map(({ key, label }, idx) => {
            const data = predictions[key];
            if (!data) return null;
            
            const isOnTrack = data.status === "on_track";
            
            return (
              <motion.div 
                key={key} 
                initial={{ opacity: 0, x: -20 }} 
                animate={{ opacity: 1, x: 0 }} 
                transition={{ delay: idx * 0.15 }}
                className="relative"
              >
                {/* Timeline Dot */}
                <div className="absolute -left-[35px] top-1 h-4 w-4 rounded-full flex items-center justify-center" 
                     style={{ background: isOnTrack ? "#34d399" : "#8b5cf6", boxShadow: `0 0 10px ${isOnTrack ? "#34d399" : "#8b5cf6"}` }}>
                  {isOnTrack ? <CheckCircle2 className="h-3 w-3 text-[#0d0d20]" /> : <div className="h-2 w-2 rounded-full bg-white" />}
                </div>

                <div className="bg-[rgba(13,13,32,0.8)] border border-[rgba(139,92,246,0.15)] rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="h-4 w-4 text-[var(--muted)]" />
                    <span className="text-xs font-bold text-[var(--muted)] uppercase">{label}</span>
                    <span className="ml-auto text-[9px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider" 
                          style={{ background: isOnTrack ? "rgba(52,211,153,0.1)" : "rgba(139,92,246,0.1)", color: isOnTrack ? "#34d399" : "#a855f7" }}>
                      {isOnTrack ? "On Track" : "Projected"}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white mb-1">{data.title}</h3>
                  <p className="text-xs text-[var(--muted)] leading-relaxed">{data.description}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
        
        <div className="mt-4 p-4 rounded-xl bg-[rgba(52,211,153,0.05)] border border-[rgba(52,211,153,0.1)] flex items-center gap-3">
           <TrendingUp className="h-5 w-5 text-[#34d399]" />
           <p className="text-xs text-[var(--muted)]">Keep completing your daily missions to stay on track or accelerate these timelines.</p>
        </div>
      </motion.div>
    </div>
  );
}
