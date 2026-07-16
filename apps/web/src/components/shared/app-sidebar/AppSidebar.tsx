"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/resumes", label: "Resumes" },
  { href: "/jobs", label: "Jobs" },
  { href: "/cover-letters", label: "Cover Letters" },
  { href: "/profile", label: "Profile" },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <nav className="flex w-52 shrink-0 flex-col gap-0.5 border-r border-[--border] bg-[--surface] px-3 py-6">
      <p className="mb-4 px-2 text-xs font-semibold uppercase tracking-widest text-[--muted]">
        Renzoa
      </p>
      {NAV_ITEMS.map(({ href, label }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "rounded-lg px-3 py-2 text-sm transition",
              active
                ? "bg-[--primary]/10 font-medium text-[--primary]"
                : "text-[--fg] hover:bg-[--border]/40",
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
