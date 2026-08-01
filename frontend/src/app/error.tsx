"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global Error Boundary caught:", error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0d0d20] p-4 text-center">
      <div className="max-w-md w-full bg-[rgba(13,13,32,0.8)] border border-[rgba(255,100,100,0.2)] rounded-2xl p-8 shadow-2xl">
        <div className="h-16 w-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="h-8 w-8 text-red-400" />
        </div>
        
        <h1 className="text-xl font-bold text-white mb-2">Something went wrong</h1>
        <p className="text-sm text-[var(--muted)] mb-8">
          The application encountered an unexpected error. Don&apos;t worry, your data is safe.
        </p>
        
        <button
          onClick={() => reset()}
          className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-[var(--accent)] hover:bg-[#7c3aed] text-white rounded-xl font-semibold transition-colors"
        >
          <RefreshCw className="h-4 w-4" />
          Recover & Continue
        </button>
      </div>
    </div>
  );
}
