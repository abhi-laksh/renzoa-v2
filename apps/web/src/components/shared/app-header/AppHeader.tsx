"use client";

import { useAuth } from "@/hooks/useAuth";

export function AppHeader() {
  const { user, signOut, isLoading } = useAuth();

  return (
    <header className="flex h-14 flex-shrink-0 items-center justify-end gap-4 border-b border-[var(--border)] bg-[var(--surface)] px-6">
      {!isLoading && user && (
        <span className="text-sm text-[var(--muted)]">{user.name ?? user.email}</span>
      )}
      <button
        type="button"
        onClick={signOut}
        className="rounded-full px-3 py-1.5 text-sm text-[var(--primary)] transition hover:bg-[var(--border)]"
      >
        Sign out
      </button>
    </header>
  );
}
