"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";

export function AppHeader() {
  const { user, signOut } = useAuth();

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-5">
      <Link href="/resumes" className="flex items-center gap-2">
        <span
          className="grid size-7 place-items-center rounded-md font-serif text-sm text-[var(--primary-fg)]"
          style={{ background: "var(--primary)" }}
        >
          R
        </span>
        <span className="font-serif text-lg tracking-tight">Renzoa</span>
      </Link>
      {user && (
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-[var(--muted)] sm:block">{user.email}</span>
          <button
            type="button"
            onClick={signOut}
            className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--muted)] transition hover:bg-[var(--border)]/50 hover:text-[var(--fg)]"
          >
            Sign out
          </button>
        </div>
      )}
    </header>
  );
}
