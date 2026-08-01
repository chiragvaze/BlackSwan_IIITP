"use client";

import { motion } from "framer-motion";
import { X, Target, Flame } from "lucide-react";
import type { RecommendationItem } from "@/types";

interface RecommendationModalProps {
  item: RecommendationItem;
  onClose: () => void;
}

export function RecommendationModal({ item, onClose }: RecommendationModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 10 }} 
        animate={{ scale: 1, opacity: 1, y: 0 }} 
        exit={{ scale: 0.95, opacity: 0, y: 10 }}
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl p-6 shadow-2xl flex flex-col gap-6"
        style={{ background: "#0d0d20", border: "1px solid rgba(139,92,246,0.2)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-full bg-[rgba(255,255,255,0.05)] text-[var(--muted)] hover:text-white hover:bg-[rgba(255,255,255,0.1)] transition-colors">
          <X className="h-5 w-5" />
        </button>
        
        <div>
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize inline-flex mb-3" style={{ background: `rgba(139,92,246,0.2)`, color: "#a855f7" }}>
            {item.category || item.type || "Resource"}
          </span>
          {item.novelty_score !== undefined && (
             <span className="ml-2 text-[10px] font-semibold px-2 py-0.5 rounded-full inline-flex mb-3" style={{ background: `rgba(251,191,36,0.15)`, color: "#fbbf24" }}>
               🔥 {Math.round(item.novelty_score)}% Novelty
             </span>
          )}
          <h2 className="text-2xl font-bold text-white mb-2 leading-tight">{item.title}</h2>
          <p className="text-sm text-[var(--muted)] leading-relaxed">{item.description}</p>
          
          {(item.deadline || item.location) && (
             <div className="flex gap-3 mt-3">
                {item.deadline && <span className="text-xs text-[#fbbf24] bg-[#fbbf24]/10 px-2 py-1 rounded">⏰ Deadline: {item.deadline}</span>}
                {item.location && <span className="text-xs text-white bg-white/10 px-2 py-1 rounded">📍 {item.location}</span>}
             </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
           <div className="p-4 rounded-xl bg-[rgba(139,92,246,0.05)] border border-[rgba(139,92,246,0.1)]">
              <h3 className="text-xs font-semibold text-[var(--accent)] mb-2 flex items-center gap-1.5"><Target className="h-4 w-4"/> Why This?</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">{item.why_this || item.why}</p>
           </div>
           <div className="p-4 rounded-xl bg-[rgba(52,211,153,0.05)] border border-[rgba(52,211,153,0.1)]">
              <h3 className="text-xs font-semibold text-[#34d399] mb-2 flex items-center gap-1.5"><Flame className="h-4 w-4"/> Why Now?</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">{item.why_now || "This is perfectly timed for your current identity trajectory."}</p>
           </div>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-white mb-1">Expected Impact</h3>
            <p className="text-xs text-[var(--muted)]">{item.expected_impact || "Accelerated growth in your primary focus area."}</p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white mb-1">What if ignored?</h3>
            <p className="text-xs text-[var(--muted)]">{item.what_if_ignored || "You risk stagnating on your current growth gap."}</p>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-[var(--glass-border)] bg-[rgba(0,0,0,0.2)] mt-2">
          <h3 className="text-sm font-semibold text-white mb-2">Next Action</h3>
          <p className="text-sm text-[var(--muted)]">{item.next_action || "Block off time today to explore this."}</p>
          
          <div className="flex gap-3 mt-4">
             {item.url && (
               <a href={item.url} target="_blank" rel="noreferrer" className="flex-1 py-2.5 rounded-lg bg-[var(--accent)] text-white text-sm font-semibold hover:bg-[#7c3aed] transition-colors text-center">
                 Open Resource
               </a>
             )}
             <button className="flex-1 py-2.5 rounded-lg border border-[var(--glass-border)] text-white text-sm font-semibold hover:bg-[rgba(255,255,255,0.05)] transition-colors">
               Add to Plan
             </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
