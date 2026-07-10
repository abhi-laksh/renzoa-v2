"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { brand } from "@/components/landing/content";
import { TINT, HEAD } from "@/components/site/theme";

const NAV = [
  { label: "Resumes", href: "/resumes" },
  { label: "Jobs", href: "/jobs" },
  { label: "Cover Letters", href: "/cover-letters" },
  { label: "Profile", href: "/profile" },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-56 shrink-0 flex-col border-r border-[#2a1a10]/10 bg-[#fdf8ec] md:flex">
      <div className="flex h-14 items-center border-b border-[#2a1a10]/10 px-4">
        <Link href="/resumes" className="flex items-center gap-2">
          <span
            className="grid size-7 place-items-center rounded-md font-serif text-sm text-[#f5ecdc]"
            style={{ background: TINT }}
          >
            R
          </span>
          <span className={`${HEAD} text-lg`}>{brand.name}</span>
        </Link>
      </div>
      <nav className="flex-1 overflow-y-auto p-3">
        <ul className="space-y-0.5">
          {NAV.map((n) => {
            const active = pathname === n.href || pathname.startsWith(n.href + "/");
            return (
              <li key={n.href}>
                <Link
                  href={n.href}
                  className={`flex items-center rounded-lg px-3 py-2 text-sm transition-colors ${
                    active
                      ? "bg-[#5a3825]/10 font-medium text-[#5a3825]"
                      : "text-[#2a1a10]/70 hover:bg-[#2a1a10]/5 hover:text-[#2a1a10]"
                  }`}
                >
                  {n.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
