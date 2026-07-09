"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/resumes", label: "Resumes" },
  { href: "/jobs", label: "Jobs" },
  { href: "/cover-letters", label: "Cover Letters" },
  { href: "/profile", label: "Profile" },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();

  return (
    <aside className="flex w-56 flex-col border-r border-[#d9c9ad] bg-[#fdf8ec]">
      <nav className="flex-1 space-y-1 p-4 pt-16">
        {NAV.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "block rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-[#5a3825] text-[#fdf8ec]"
                  : "text-[#2a1a10] hover:bg-[#e9dcc1]",
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-[#d9c9ad] p-4">
        {user && (
          <div className="mb-3 text-xs text-[#7a6553] truncate">{user.email}</div>
        )}
        <button
          onClick={signOut}
          className="w-full rounded-lg px-3 py-2 text-left text-sm text-[#7a6553] transition-colors hover:bg-[#e9dcc1] hover:text-[#2a1a10]"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}
