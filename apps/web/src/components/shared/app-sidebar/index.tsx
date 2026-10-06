"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { TINT } from "@/components/site/theme";

const NAV = [
  { label: "Resumes", href: "/resumes" },
  { label: "Cover Letters", href: "/cover-letters" },
  { label: "Jobs", href: "/jobs" },
  { label: "Profile", href: "/profile" },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-52 shrink-0 border-r border-neutral-100 bg-white lg:flex lg:flex-col">
      <div className="flex h-14 items-center border-b border-neutral-100 px-5">
        <Link href="/resumes" className="flex items-center gap-2">
          <span
            className="grid size-7 place-items-center rounded-md font-serif text-sm text-[#f5ecdc]"
            style={{ background: TINT }}
          >
            R
          </span>
          <span className="font-serif text-base tracking-tight">Renzoa</span>
        </Link>
      </div>
      <nav className="flex flex-col gap-0.5 p-3">
        {NAV.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm transition",
                active
                  ? "bg-[#f5ecdc] font-medium text-[#5a3825]"
                  : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900",
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
