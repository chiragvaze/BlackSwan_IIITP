"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home, Compass, Sparkles, Rocket, BookOpen, CheckSquare,
  FolderOpen, Users, UserCheck, PenLine, Bookmark, BarChart2,
  MessageCircle, User, Settings, LogOut, Bell, Search,
  Bot, ArrowRight, Menu, X,
} from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { APP_NAME, NAV_ITEMS } from "@/constants";
import { useAuthStore } from "@/store/auth";
import { useUIStore } from "@/store/ui";
import { authApi } from "@/services/api";
import { cn } from "@/utils/cn";

const iconMap: Record<string, React.ElementType> = {
  Home, Compass, Sparkles, Rocket, BookOpen, CheckSquare,
  FolderOpen, Users, UserCheck, PenLine, Bookmark, BarChart2,
  MessageCircle, User, Settings,
};

// Sidebar nav items (excluding settings, profile, future self from main group)
const PRIMARY_NAV = NAV_ITEMS.filter(
  (i) => !["Settings", "Profile", "Future Self"].includes(i.label)
);
const BOTTOM_NAV = NAV_ITEMS.filter((i) =>
  ["Future Self", "Profile", "Settings"].includes(i.label)
);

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
    <div className="flex min-h-dvh" style={{ background: "var(--background)" }}>
      {/* ── Sidebar ── */}
      <AnimatePresence initial={false}>
        {sidebarOpen && (
          <>
            {/* Mobile overlay */}
            <motion.div
              key="overlay"
              className="fixed inset-0 z-30 md:hidden"
              style={{ background: "rgba(0,0,0,0.6)" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              key="sidebar"
              initial={reduce ? false : { x: -240, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={reduce ? undefined : { x: -240, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="fixed inset-y-0 left-0 z-40 flex flex-col md:static md:z-auto"
              style={{
                width: 220,
                background: "var(--sidebar)",
                borderRight: "1px solid rgba(139,92,246,0.12)",
                backdropFilter: "blur(20px)",
              }}>
              {/* Brand */}
              <div className="flex items-center justify-between px-5 pt-5 pb-4">
                <Link href="/dashboard" className="flex items-center gap-2.5">
                  <div className="h-7 w-7 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: "linear-gradient(135deg,#7c3aed,#a855f7)" }}>
                    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white" aria-label="Swan">
                      <path d="M12 2C8.5 2 6 4.5 6 7c0 1.8 1 3.4 2.5 4.3L5 20h14l-3.5-8.7C17 10.4 18 8.8 18 7c0-2.5-2.5-5-6-5zm0 2c2.2 0 4 1.5 4 3 0 1.3-.8 2.4-2 3l-2 .7-2-.7c-1.2-.6-2-1.7-2-3 0-1.5 1.8-3 4-3z" />
                    </svg>
                  </div>
                  <span className="font-display text-base font-semibold tracking-tight">
                    {APP_NAME}<sup className="text-[var(--accent)] text-[9px] ml-0.5">+</sup>
                  </span>
                </Link>
                <button
                  className="md:hidden p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--sidebar-hover)] transition-colors"
                  onClick={() => setSidebarOpen(false)}>
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Primary nav */}
              <nav className="flex-1 overflow-y-auto px-3 pb-2 space-y-0.5">
                {PRIMARY_NAV.map((item) => {
                  const Icon = iconMap[item.icon] ?? Home;
                  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  const hasBadge = "badge" in item && item.badge;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => { if (window.innerWidth < 768) setSidebarOpen(false); }}
                      className={cn(
                        "sidebar-link group",
                        active && "active"
                      )}>
                      <Icon className="h-4 w-4 flex-shrink-0" />
                      <span className="flex-1 truncate">{item.label}</span>
                      {hasBadge && (
                        <span className="badge-new">{String(hasBadge)}</span>
                      )}
                    </Link>
                  );
                })}
              </nav>

              {/* AI Companion section */}
              <div className="mx-3 mb-3 rounded-xl p-3" style={{
                background: "rgba(139,92,246,0.08)",
                border: "1px solid rgba(139,92,246,0.18)",
              }}>
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="h-6 w-6 rounded-full flex items-center justify-center"
                    style={{ background: "linear-gradient(135deg,#7c3aed,#a855f7)" }}>
                    <Bot className="h-3.5 w-3.5 text-white" />
                  </div>
                  <span className="text-xs font-semibold text-[var(--foreground)]">Your AI Companion</span>
                </div>
                <p className="text-[10px] text-[var(--muted)] leading-relaxed mb-2">
                  Ask anything about your growth, goals or next steps.
                </p>
                <Link href="/chat"
                  onClick={() => { if (window.innerWidth < 768) setSidebarOpen(false); }}
                  className="flex items-center gap-1.5 text-xs font-medium text-[var(--accent-secondary)] hover:text-[var(--accent)] transition-colors">
                  Ask {APP_NAME} <ArrowRight className="h-3 w-3" />
                </Link>
              </div>

              {/* Bottom nav */}
              <div className="px-3 pb-2 space-y-0.5 border-t border-[var(--glass-border)] pt-2">
                {BOTTOM_NAV.map((item) => {
                  const Icon = iconMap[item.icon] ?? Settings;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => { if (window.innerWidth < 768) setSidebarOpen(false); }}
                      className={cn("sidebar-link", active && "active")}>
                      <Icon className="h-4 w-4 flex-shrink-0" />
                      <span className="flex-1 truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>

              {/* User profile row */}
              <div className="px-4 py-3 border-t border-[var(--glass-border)] flex items-center gap-3">
                <div className="h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-xs text-white"
                  style={{ background: "linear-gradient(135deg,#7c3aed,#a855f7)" }}>
                  {user?.full_name?.[0]?.toUpperCase() ?? "U"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-[var(--foreground)] truncate">{user?.full_name}</p>
                  <p className="text-[10px] text-[var(--muted)] truncate">Building my future</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--danger)] hover:bg-[var(--sidebar-hover)] transition-colors"
                  title="Sign out">
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ── Main content ── */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* ── Top header ── */}
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 px-4 border-b border-[var(--glass-border)]"
          style={{ background: "rgba(6,6,18,0.85)", backdropFilter: "blur(12px)" }}>
          {/* Hamburger */}
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--sidebar-hover)] transition-colors"
            aria-label="Toggle sidebar">
            <Menu className="h-5 w-5" />
          </button>

          {/* Search */}
          <div className="flex-1 max-w-xs hidden sm:flex items-center gap-2 rounded-xl px-3 py-1.5"
            style={{ background: "rgba(139,92,246,0.07)", border: "1px solid rgba(139,92,246,0.15)" }}>
            <Search className="h-3.5 w-3.5 text-[var(--muted)] flex-shrink-0" />
            <input
              type="text"
              placeholder="Search anything…"
              className="flex-1 text-sm bg-transparent outline-none text-[var(--foreground)] placeholder:text-[var(--muted)]"
            />
            <kbd className="hidden sm:inline text-[10px] text-[var(--muted)] px-1.5 py-0.5 rounded border border-[var(--glass-border)]">⌘K</kbd>
          </div>

          <div className="flex-1 sm:hidden" />

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {/* Notification bell */}
            <button className="relative p-2 rounded-xl text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--sidebar-hover)] transition-colors">
              <Bell className="h-4.5 w-4.5" />
              <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full text-[9px] font-bold flex items-center justify-center text-white"
                style={{ background: "var(--accent-2)" }}>3</span>
            </button>

            {/* Daily Check-in */}
            <Link href="/reflection"
              className="btn-gradient rounded-xl px-3 py-2 text-xs font-semibold flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              Daily Check-in
            </Link>

            {/* Mobile user avatar */}
            <div className="h-8 w-8 rounded-full flex items-center justify-center md:hidden font-bold text-xs text-white flex-shrink-0"
              style={{ background: "linear-gradient(135deg,#7c3aed,#a855f7)" }}>
              {user?.full_name?.[0]?.toUpperCase() ?? "U"}
            </div>
          </div>
        </header>

        {/* ── Page content ── */}
        <main className="flex-1 p-4 md:p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
