"use client";

import { useAuth } from "@/hooks/useAuth";

export function AppHeader() {
  const { user, signOut } = useAuth();

  return (
    <header className="flex h-14 items-center justify-between border-b border-border bg-surface px-6">
      <div className="flex-1" />
      <div className="flex items-center gap-3">
        {user && (
          <span className="hidden text-sm text-muted sm:block">{user.email}</span>
        )}
        <button
          onClick={signOut}
          className="rounded-md px-3 py-1.5 text-sm text-muted transition hover:bg-border/60 hover:text-fg"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
