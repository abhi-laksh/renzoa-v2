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
    <aside className="flex h-full w-56 shrink-0 flex-col border-r border-border bg-surface">
      <div className="flex h-14 items-center border-b border-border px-5">
        <Link href="/resumes" className="font-serif text-xl font-semibold text-primary">
          Renzoa
        </Link>
      </div>
      <nav className="flex flex-col gap-0.5 p-3 flex-1">
        {NAV.map((item) => {
          const active =
            item.href === "/resumes"
              ? pathname === "/resumes" || pathname.startsWith("/resumes/")
              : pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-primary text-primary-fg font-medium"
                  : "text-muted hover:bg-border/50 hover:text-fg",
              )}
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
