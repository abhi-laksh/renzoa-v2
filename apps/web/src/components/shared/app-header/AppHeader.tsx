"use client";

import { useAuth } from "@/hooks/useAuth";

export function AppHeader() {
  const { user, signOut } = useAuth();

  return (
    <header className="flex h-12 items-center justify-between border-b border-[--border] bg-[--surface] px-5">
      <span className="text-sm font-semibold text-[--fg]">Renzoa</span>
      <div className="flex items-center gap-3">
        {user && (
          <span className="text-xs text-[--muted]">{user.email}</span>
        )}
        <button
          onClick={signOut}
          className="rounded-md px-2.5 py-1 text-xs text-[--muted] transition hover:bg-[--border]/50 hover:text-[--fg]"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
