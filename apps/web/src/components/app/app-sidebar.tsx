"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Resumes", href: "/resumes", icon: "📄" },
  { label: "Jobs", href: "/jobs", icon: "💼" },
  { label: "Cover Letters", href: "/cover-letters", icon: "✉️" },
  { label: "Profile", href: "/profile", icon: "👤" },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-[var(--border)] bg-[var(--surface)] px-3 py-5">
      <nav className="flex flex-col gap-0.5">
        {NAV.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-[var(--primary)] text-[var(--primary-fg)] font-medium"
                  : "text-[var(--muted)] hover:bg-[var(--border)]/50 hover:text-[var(--fg)]",
              )}
            >
              <span className="text-base leading-none">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
