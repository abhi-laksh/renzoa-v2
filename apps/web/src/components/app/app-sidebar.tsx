"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { TINT, HEAD } from "@/components/site/theme";

const NAV = [
  { l: "Resumes", h: "/resumes", icon: "📄" },
  { l: "Jobs", h: "/jobs", icon: "💼" },
  { l: "Cover Letters", h: "/cover-letters", icon: "✉️" },
  { l: "Profile", h: "/profile", icon: "👤" },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-56 shrink-0 flex-col border-r border-[#2a1a10]/10 bg-[#fbf6ea] lg:flex">
      <div className="flex h-14 items-center border-b border-[#2a1a10]/10 px-4">
        <Link href="/" className="flex items-center gap-2">
          <span
            className="grid size-7 place-items-center rounded-md font-serif text-sm text-[#f5ecdc]"
            style={{ background: TINT }}
          >
            R
          </span>
          <span className={`${HEAD} text-lg`}>Renzoa</span>
        </Link>
      </div>
      <nav className="flex-1 space-y-0.5 p-2 pt-3">
        {NAV.map((n) => {
          const isActive = pathname === n.h || pathname.startsWith(n.h + "/");
          return (
            <Link
              key={n.h}
              href={n.h}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition",
                isActive
                  ? "font-semibold text-[#f5ecdc]"
                  : "text-[#2a1a10]/70 hover:bg-white/70 hover:text-[#2a1a10]",
              )}
              style={isActive ? { background: TINT } : undefined}
            >
              <span className="text-base">{n.icon}</span>
              {n.l}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
