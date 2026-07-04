"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUiStore } from "@/lib/stores/ui";
import { TINT } from "@/components/site/theme";

const NAV = [
  {
    label: "Resumes",
    href: "/resumes",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
        <rect x="2" y="1" width="12" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.25" />
        <line x1="5" y1="5" x2="11" y2="5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
        <line x1="5" y1="8" x2="11" y2="8" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
        <line x1="5" y1="11" x2="9" y2="11" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    label: "Cover Letters",
    href: "/cover-letters",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
        <rect x="1" y="3" width="14" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.25" />
        <path d="M1.5 3.5 L8 9 L14.5 3.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    label: "Jobs",
    href: "/jobs",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
        <rect x="1" y="5" width="14" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.25" />
        <path d="M5 5V4a3 3 0 0 1 6 0v1" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
        <line x1="8" y1="8" x2="8" y2="11" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    label: "Profile",
    href: "/profile",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
        <circle cx="8" cy="5" r="3" stroke="currentColor" strokeWidth="1.25" />
        <path d="M2 14c0-3 2.686-5 6-5s6 2 6 5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
      </svg>
    ),
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar } = useUiStore();

  return (
    <aside
      className="flex flex-col border-r border-[#d9c9ad] bg-[#fbf6ea] transition-all duration-200"
      style={{ width: sidebarCollapsed ? "56px" : "220px", minWidth: sidebarCollapsed ? "56px" : "220px" }}
    >
      {/* Logo row */}
      <div className="flex h-14 items-center justify-between px-3 border-b border-[#d9c9ad]">
        {!sidebarCollapsed && (
          <Link href="/resumes" className="flex items-center gap-2">
            <span
              className="grid size-7 place-items-center rounded-md font-serif text-sm text-[#f5ecdc]"
              style={{ background: TINT }}
            >
              R
            </span>
            <span className="font-serif text-base tracking-tight text-[#2a1a10]">Renzoa</span>
          </Link>
        )}
        {sidebarCollapsed && (
          <Link href="/resumes" className="mx-auto">
            <span
              className="grid size-7 place-items-center rounded-md font-serif text-sm text-[#f5ecdc]"
              style={{ background: TINT }}
            >
              R
            </span>
          </Link>
        )}
        <button
          type="button"
          onClick={toggleSidebar}
          className="ml-auto grid size-7 place-items-center rounded-md text-[#2a1a10]/50 transition hover:bg-[#2a1a10]/8 hover:text-[#2a1a10]"
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
            {sidebarCollapsed ? (
              <path d="M3 2 L9 7 L3 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <path d="M11 2 L5 7 L11 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            )}
          </svg>
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 px-2 space-y-0.5">
        {NAV.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition ${
                active
                  ? "bg-[#5a3825] text-[#f5ecdc]"
                  : "text-[#2a1a10]/70 hover:bg-[#2a1a10]/8 hover:text-[#2a1a10]"
              }`}
              title={sidebarCollapsed ? item.label : undefined}
            >
              <span className="shrink-0">{item.icon}</span>
              {!sidebarCollapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
