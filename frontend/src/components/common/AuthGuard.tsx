"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/store/auth";
import { LoadingSkeleton } from "@/components/common/LoadingSkeleton";

export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const hydrated = useAuthStore((s) => s.hydrated);
  const setHydrated = useAuthStore((s) => s.setHydrated);

  useEffect(() => {
    const unsub = useAuthStore.persist.onFinishHydration(() => setHydrated(true));
    if (useAuthStore.persist.hasHydrated()) setHydrated(true);
    return unsub;
  }, [setHydrated]);

  useEffect(() => {
    if (!hydrated) return;
    if (!accessToken || !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (!user.onboarding_completed && pathname !== "/onboarding") {
      router.replace("/onboarding");
      return;
    }
    if (user.onboarding_completed && pathname === "/onboarding") {
      router.replace("/dashboard");
    }
  }, [hydrated, accessToken, user, pathname, router]);

  if (!hydrated) {
    return (
      <div className="flex min-h-dvh items-center justify-center p-8">
        <LoadingSkeleton className="h-32 w-full max-w-md" lines={4} />
      </div>
    );
  }

  if (!accessToken || !user) return null;
  if (!user.onboarding_completed && pathname !== "/onboarding") return null;
  if (user.onboarding_completed && pathname === "/onboarding") return null;

  return <>{children}</>;
}
