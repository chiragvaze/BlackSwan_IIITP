"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  Calendar,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Settings,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { APP_NAME, NAV_ITEMS } from "@/constants";
import { useAuthStore } from "@/store/auth";
import { useUIStore } from "@/store/ui";
import { authApi } from "@/services/api";
import { cn } from "@/utils/cn";
import { AuroraBackground } from "./AuroraBackground";
import { Button } from "@/components/ui/button";

const iconMap = {
  LayoutDashboard,
  Sparkles,
  Calendar,
  BookOpen,
  MessageCircle,
  User,
  Settings,
} as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const refreshToken = useAuthStore((s) => s.refreshToken);
  const logout = useAuthStore((s) => s.logout);
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const reduce = useReducedMotion();

  async function handleLogout() {
    try {
      await authApi.logout(refreshToken);
    } catch {
      // ignore network errors on logout
    }
    logout();
    router.replace("/login");
  }

  return (
    <AuroraBackground intensity="subtle">
      <div className="flex min-h-dvh">
        <AnimatePresence initial={false}>
          {sidebarOpen ? (
            <motion.aside
              key="sidebar"
              initial={reduce ? false : { x: -24, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={reduce ? undefined : { x: -24, opacity: 0 }}
              transition={{ duration: 0.28 }}
              className="fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[var(--glass-border)] bg-[var(--sidebar)] backdrop-blur-xl md:static"
            >
              <div className="flex items-center justify-between px-5 py-5">
                <Link href="/dashboard" className="font-display text-xl tracking-tight">
                  <span className="text-gradient">{APP_NAME}</span>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close sidebar"
                >
                  <X />
                </Button>
              </div>

              <nav className="flex flex-1 flex-col gap-1 px-3">
                {NAV_ITEMS.map((item) => {
                  const Icon = iconMap[item.icon as keyof typeof iconMap];
                  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => {
                        if (window.innerWidth < 768) setSidebarOpen(false);
                      }}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                        active
                          ? "bg-[var(--accent)]/15 text-[var(--accent)]"
                          : "text-[var(--muted)] hover:bg-[var(--input)] hover:text-[var(--foreground)]"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="border-t border-[var(--border)] p-4">
                <p className="truncate text-sm font-medium">{user?.full_name}</p>
                <p className="truncate text-xs text-[var(--muted)]">{user?.email}</p>
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-3 w-full justify-start gap-2 text-[var(--muted)]"
                  onClick={handleLogout}
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </Button>
              </div>
            </motion.aside>
          ) : null}
        </AnimatePresence>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-[var(--glass-border)] bg-[var(--sidebar)]/80 px-4 backdrop-blur-xl">
            <Button variant="ghost" size="icon" onClick={toggleSidebar} aria-label="Toggle sidebar">
              <Menu className="h-5 w-5" />
            </Button>
            <div className="md:hidden">
              <span className="font-display text-base text-gradient">{APP_NAME}</span>
            </div>
          </header>
          <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </AuroraBackground>
  );
}
