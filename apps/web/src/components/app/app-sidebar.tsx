"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Resumes", href: "/resumes", icon: "📄" },
  { label: "Cover Letters", href: "/cover-letters", icon: "✉️" },
  { label: "Jobs", href: "/jobs", icon: "💼" },
  { label: "Profile", href: "/profile", icon: "👤" },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-56 flex-col border-r border-[#d9c9ad] bg-[#fdf8ec] px-3 py-6">
      <Link href="/resumes" className="mb-8 flex items-center gap-2 px-2">
        <span className="grid size-7 place-items-center rounded-md bg-[#5a3825] font-serif text-sm text-[#f5ecdc]">
          R
        </span>
        <span className="font-serif text-base font-semibold text-[#2a1a10]">Renzoa</span>
      </Link>

      <nav className="flex flex-col gap-1">
        {NAV.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
                isActive
                  ? "bg-[#5a3825]/10 font-medium text-[#5a3825]"
                  : "text-[#7a6553] hover:bg-[#5a3825]/5 hover:text-[#2a1a10]",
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
