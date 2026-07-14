"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/lib/stores/ui";
import { HEAD, TINT } from "@/components/site/theme";

const NAV = [
  {
    label: "Resumes",
    href: "/resumes",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </svg>
    ),
  },
  {
    label: "Cover Letters",
    href: "/cover-letters",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
        <polyline points="22,6 12,13 2,6" />
      </svg>
    ),
  },
  {
    label: "Jobs",
    href: "/jobs",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      </svg>
    ),
  },
  {
    label: "Profile",
    href: "/profile",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar } = useUiStore();

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r border-[#d9c9ad] bg-[#fdf8ec] transition-all duration-200",
        sidebarCollapsed ? "w-14" : "w-56",
      )}
    >
      {/* brand + toggle */}
      <div className="flex h-14 items-center justify-between px-3 border-b border-[#d9c9ad]">
        {!sidebarCollapsed && (
          <Link href="/resumes" className={cn(HEAD, "text-lg text-[#2a1a10]")}>
            Renzoa
          </Link>
        )}
        <button
          type="button"
          onClick={toggleSidebar}
          className="ml-auto grid size-8 place-items-center rounded-lg text-[#7a6553] hover:bg-[#e9dcc1] transition"
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {sidebarCollapsed ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <polyline points="9 18 15 12 9 6" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <polyline points="15 18 9 12 15 6" />
            </svg>
          )}
        </button>
      </div>

      {/* nav links */}
      <nav className="flex flex-col gap-1 p-2 flex-1">
        {NAV.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition",
                active
                  ? "bg-[#5a3825] text-[#fdf8ec]"
                  : "text-[#7a6553] hover:bg-[#e9dcc1] hover:text-[#2a1a10]",
                sidebarCollapsed && "justify-center px-0",
              )}
              title={sidebarCollapsed ? item.label : undefined}
            >
              <span className={cn("shrink-0", active ? "text-[#fdf8ec]" : "")}>{item.icon}</span>
              {!sidebarCollapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* bottom logo mark when collapsed */}
      {sidebarCollapsed && (
        <div className="p-2 pb-3 text-center">
          <span
            className="grid size-8 place-items-center rounded-md font-serif text-sm text-[#fdf8ec] mx-auto"
            style={{ background: TINT }}
          >
            R
          </span>
        </div>
      )}
    </aside>
  );
}
