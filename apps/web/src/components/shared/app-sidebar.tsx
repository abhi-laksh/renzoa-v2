"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

interface NavItem {
  label: string;
  href: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Resumes", href: "/resumes", icon: "▤" },
  { label: "Jobs", href: "/jobs", icon: "◆" },
  { label: "Profile", href: "/profile", icon: "○" },
];

function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppSidebar({ className }: { className?: string }) {
  const pathname = usePathname();
  const { user, signOut } = useAuth();

  const initial = user?.email?.charAt(0).toUpperCase() ?? "R";

  return (
    <aside
      className={cn(
        "w-56 shrink-0 flex-col border-r border-border bg-surface",
        className,
      )}
    >
      {/* Brand */}
      <div className="flex h-14 items-center border-b border-border px-5">
        <Link
          href="/"
          className="font-serif text-xl font-semibold tracking-tight text-primary transition-colors hover:text-accent"
        >
          Renzoa
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex flex-1 flex-col gap-1 p-3">
        {NAV_ITEMS.map((item) => {
          const active = isActivePath(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-primary text-primary-fg"
                  : "text-fg hover:bg-bg",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-5 place-items-center text-xs",
                  active ? "text-primary-fg" : "text-muted",
                )}
              >
                {item.icon}
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer / account */}
      <div className="border-t border-border p-3">
        <div className="mb-2 flex items-center gap-3 px-1">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-fg">
            {initial}
          </span>
          <span className="min-w-0 flex-1 truncate text-xs text-muted">
            {user?.email ?? "Signed in"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => signOut()}
          className="w-full rounded-lg border border-border px-3 py-2 text-sm font-medium text-fg transition-colors hover:bg-bg"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}
