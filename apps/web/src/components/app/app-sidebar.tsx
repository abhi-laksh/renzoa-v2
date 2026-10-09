"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { TINT } from "@/components/site/theme";
import { brand } from "@/components/landing/content";

const NAV = [
  { label: "Resumes", href: "/resumes", icon: "📄" },
  { label: "Cover Letters", href: "/cover-letters", icon: "✉️" },
  { label: "Jobs", href: "/jobs", icon: "💼" },
  { label: "Profile", href: "/profile", icon: "👤" },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-56 flex-col border-r border-[#2a1a10]/10 bg-[#faf8f5] h-full">
      <div className="flex items-center gap-2 px-5 py-5 border-b border-[#2a1a10]/10">
        <span
          className="grid size-7 place-items-center rounded-md font-serif text-sm text-[#f5ecdc]"
          style={{ background: TINT }}
        >
          R
        </span>
        <span className="font-semibold text-[#2a1a10]">{brand.name}</span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {NAV.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-[#2a1a10]/10 font-semibold text-[#2a1a10]"
                  : "text-[#2a1a10]/65 hover:bg-[#2a1a10]/5 hover:text-[#2a1a10]"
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
