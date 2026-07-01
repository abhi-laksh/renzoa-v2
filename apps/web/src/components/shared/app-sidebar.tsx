"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { TINT, TINT_SOFT, HEAD, ESPRESSO } from "@/components/site/theme";

const NAV = [
  { label: "Resumes", href: "/resumes", icon: "📄" },
  { label: "Cover Letters", href: "/cover-letters", icon: "✉️" },
  { label: "Jobs", href: "/jobs", icon: "💼" },
  { label: "Profile", href: "/profile", icon: "👤" },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside
      className="hidden w-56 shrink-0 flex-col border-r border-[#2a1a10]/10 bg-[#fbf6ea] md:flex"
      style={{ minHeight: "calc(100vh - 56px)" }}
    >
      <nav className="flex flex-col gap-1 p-3">
        {NAV.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition",
                active
                  ? "bg-[#5a3825]/10 text-[#5a3825]"
                  : "text-[#2a1a10]/70 hover:bg-[#2a1a10]/5 hover:text-[#2a1a10]",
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
