"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

const NAV_LINKS = [
  { label: "Resumes", href: "/resumes" },
  { label: "Jobs", href: "/jobs" },
  { label: "Cover Letters", href: "/cover-letters" },
];

export function AppNav() {
  const pathname = usePathname();
  const { user, signOut, isLoading } = useAuth();

  return (
    <header className="sticky top-0 z-20 border-b border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <div className="flex items-center gap-6">
          <Link href="/resumes" className="text-base font-bold text-amber-700">
            Renzoa
          </Link>
          <nav className="flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-md px-3 py-1.5 text-sm transition",
                  pathname.startsWith(link.href)
                    ? "bg-amber-50 font-medium text-amber-800"
                    : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900",
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          {!isLoading && user && (
            <span className="text-sm text-neutral-500">{user.email}</span>
          )}
          <button
            onClick={signOut}
            className="rounded-md px-3 py-1.5 text-sm text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
