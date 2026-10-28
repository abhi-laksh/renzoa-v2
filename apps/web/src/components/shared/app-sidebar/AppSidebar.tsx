"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Resumes", href: "/resumes" },
  { label: "Cover Letters", href: "/cover-letters" },
  { label: "Jobs", href: "/jobs" },
  { label: "Profile", href: "/profile" },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-56 flex-shrink-0 flex-col border-r border-[var(--border)] bg-[var(--surface)]">
      <div className="border-b border-[var(--border)] px-5 py-4">
        <span className="font-serif text-lg font-semibold text-[var(--primary)]">Renzoa</span>
      </div>
      <nav className="flex-1 px-2 py-4">
        {NAV.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            className={cn(
              "mb-0.5 block rounded-md px-3 py-2 text-sm transition",
              pathname.startsWith(n.href)
                ? "bg-[var(--primary)] text-[var(--primary-fg)]"
                : "text-[var(--fg)] hover:bg-[var(--border)]",
            )}
          >
            {n.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
