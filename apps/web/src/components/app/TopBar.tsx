"use client";

import { usePathname } from "next/navigation";
import { LogOut, Menu, ChevronRight } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useShellStore } from "./shell-store";
import { NAV_ITEMS } from "./nav-items";

function useBreadcrumbs(pathname: string) {
  if (pathname === "/") return [{ label: "Dashboard", href: "/" }];
  const segments = pathname.split("/").filter(Boolean);
  return segments.map((seg, idx) => {
    const href = "/" + segments.slice(0, idx + 1).join("/");
    const known = NAV_ITEMS.find((n) => n.href === href);
    const label =
      known?.label ??
      seg
        .split("-")
        .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
        .join(" ");
    return { label, href };
  });
}

export function TopBar() {
  const pathname = usePathname();
  const { user, signOut, isLoading } = useAuth();
  const toggleMobile = useShellStore((s) => s.toggleMobile);
  const crumbs = useBreadcrumbs(pathname);

  const displayName =
    (user as { name?: string; email?: string } | null)?.name ??
    (user as { email?: string } | null)?.email ??
    (isLoading ? "Loading…" : "Guest");
  const displayEmail = (user as { email?: string } | null)?.email ?? "";
  const initial = displayName?.charAt(0)?.toUpperCase() ?? "?";

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-border bg-surface px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={toggleMobile}
          aria-label="Open navigation"
          className="inline-flex h-11 w-11 items-center justify-center rounded-md text-slate-700 transition-colors duration-150 ease-out hover:bg-bg cursor-pointer lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <nav aria-label="Breadcrumb" className="min-w-0">
          <ol className="flex min-w-0 items-center gap-1.5 text-sm">
            {crumbs.map((c, idx) => {
              const last = idx === crumbs.length - 1;
              return (
                <li key={c.href} className="flex min-w-0 items-center gap-1.5">
                  {idx > 0 && (
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  )}
                  <span
                    className={
                      last
                        ? "truncate font-semibold text-fg"
                        : "truncate text-slate-600"
                    }
                  >
                    {c.label}
                  </span>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden flex-col items-end leading-tight sm:flex">
          <span className="text-sm font-medium text-fg">{displayName}</span>
          {displayEmail && displayEmail !== displayName && (
            <span className="text-xs text-slate-600">{displayEmail}</span>
          )}
        </div>
        <div
          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-fg"
          aria-hidden="true"
        >
          {initial}
        </div>
        <button
          type="button"
          onClick={() => signOut()}
          className="inline-flex h-11 min-w-11 items-center gap-2 rounded-md border border-border bg-surface px-3 text-sm font-medium text-slate-700 transition-colors duration-150 ease-out hover:bg-bg hover:text-fg cursor-pointer"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Sign out</span>
        </button>
      </div>
    </header>
  );
}
