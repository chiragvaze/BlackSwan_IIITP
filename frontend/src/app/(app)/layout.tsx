"use client";

import { AuthGuard } from "@/components/common/AuthGuard";
import { AppShell } from "@/components/common/AppShell";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <AppShell>{children}</AppShell>
    </AuthGuard>
  );
}
