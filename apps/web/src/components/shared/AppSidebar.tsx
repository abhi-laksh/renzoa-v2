"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/resumes", label: "Resumes" },
  { href: "/jobs", label: "Jobs" },
  { href: "/cover-letters", label: "Cover Letters" },
];

export function AppSidebar() {
  const pathname = usePathname();
  return (
    <aside className="flex h-full w-52 shrink-0 flex-col border-r border-[#2a1a10]/10 bg-[#fbf6ea] px-3 py-6">
      <Link href="/resumes" className="mb-8 px-2 font-serif text-lg tracking-tight text-[#5a3825]">
        Renzoa
      </Link>
      <nav className="flex flex-col gap-1">
        {NAV.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              pathname.startsWith(n.href)
                ? "bg-[#5a3825]/10 text-[#5a3825]"
                : "text-[#2a1a10]/70 hover:bg-[#2a1a10]/5 hover:text-[#2a1a10]",
            )}
          >
            {n.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
