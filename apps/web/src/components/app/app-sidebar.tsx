"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Resumes", href: "/resumes", icon: "📄" },
  { label: "Jobs", href: "/jobs", icon: "💼" },
  { label: "Cover Letters", href: "/cover-letters", icon: "✉️" },
  { label: "Interview Q&A", href: "/interview-qa", icon: "🎤" },
  { label: "LinkedIn Sync", href: "/profile", icon: "🔗" },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-56 shrink-0 border-r border-[var(--border)] bg-[var(--surface)] md:flex md:flex-col">
      <div className="flex h-14 items-center border-b border-[var(--border)] px-4">
        <Link href="/resumes" className="font-serif text-lg font-semibold text-[var(--primary)]">
          Renzoa
        </Link>
      </div>
      <nav className="flex-1 space-y-0.5 p-2">
        {NAV.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition",
                active
                  ? "bg-[var(--primary)] text-[var(--primary-fg)]"
                  : "text-[var(--fg)] hover:bg-[var(--border)]/40",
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
