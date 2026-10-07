"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

export type NavItem = { href: string; label: string; icon: string };

export const APP_NAV: NavItem[] = [
  { href: "/resumes", label: "Resumes", icon: "📄" },
  { href: "/cover-letters", label: "Cover Letters", icon: "✉️" },
  { href: "/jobs", label: "Jobs", icon: "💼" },
  { href: "/profile", label: "Profile", icon: "👤" },
];

export function AppShell({ children, nav = APP_NAV }: { children: ReactNode; nav?: NavItem[] }) {
  const pathname = usePathname();
  const { user, signOut } = useAuth();

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="min-h-screen bg-[#f5ecdc] text-[#2a1a10]">
      <header className="sticky top-0 z-20 border-b border-[#5a3825]/10 bg-[#fbf6ea]/90 backdrop-blur">
        <div className="flex h-14 items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/resumes" className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-md bg-[#5a3825] font-serif text-sm text-[#f5ecdc]">
              R
            </span>
            <span className="font-serif text-lg tracking-tight">Renzoa</span>
          </Link>
          <div className="flex min-w-0 items-center gap-3">
            {user?.email ? (
              <span className="hidden truncate text-sm text-[#2a1a10]/60 sm:inline">{user.email}</span>
            ) : null}
            <button
              type="button"
              onClick={signOut}
              className="rounded-lg border border-[#5a3825]/20 bg-white px-3 py-1.5 text-sm font-medium hover:bg-[#f5ecdc]"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="md:flex">
        <aside className="border-b border-[#5a3825]/10 bg-[#fbf6ea] md:sticky md:top-14 md:h-[calc(100vh-3.5rem)] md:w-56 md:shrink-0 md:border-b-0 md:border-r">
          <nav className="flex gap-1 overflow-x-auto px-3 py-2 md:flex-col md:px-3 md:py-4">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
                  isActive(item.href)
                    ? "bg-[#5a3825] text-[#f5ecdc]"
                    : "text-[#2a1a10]/70 hover:bg-[#5a3825]/5 hover:text-[#2a1a10]",
                )}
              >
                <span aria-hidden>{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-8 sm:px-8">
          <div className="mx-auto max-w-4xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
