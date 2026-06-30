"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { label: "Resumes", href: "/resumes" },
  { label: "Cover Letters", href: "/cover-letters" },
  { label: "Jobs", href: "/jobs" },
  { label: "Profile", href: "/profile" },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-56 shrink-0 flex-col gap-1 border-r border-border bg-surface px-3 py-6">
      <Link href="/resumes" className="mb-6 px-2 font-serif text-lg text-fg">
        Renzoa
      </Link>
      <nav className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-md px-3 py-2 text-sm transition ${
                isActive ? "bg-primary text-primary-fg" : "text-muted hover:bg-bg hover:text-fg"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
