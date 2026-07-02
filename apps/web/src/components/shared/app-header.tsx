"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";

export function AppHeader() {
  const { user, signOut } = useAuth();

  const initial = user?.email?.charAt(0).toUpperCase() ?? "R";

  return (
    <header className="flex h-14 items-center justify-between border-b border-border bg-surface px-4 md:hidden">
      <Link
        href="/"
        className="font-serif text-lg font-semibold tracking-tight text-primary"
      >
        Renzoa
      </Link>

      <div className="flex items-center gap-3">
        <span
          className="grid size-8 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-fg"
          aria-label={user?.email ?? "Account"}
          title={user?.email ?? undefined}
        >
          {initial}
        </span>
        <button
          type="button"
          onClick={() => signOut()}
          className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-fg transition-colors hover:bg-bg"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
