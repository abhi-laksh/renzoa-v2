"use client";

import { useAuth } from "@/hooks/useAuth";

export function ProtectedHeader() {
  const { user, signOut } = useAuth();

  return (
    <header className="flex h-16 shrink-0 items-center justify-end gap-4 border-b border-border bg-bg px-6">
      {user?.email && <span className="text-sm text-muted">{user.email}</span>}
      <button
        type="button"
        onClick={signOut}
        className="rounded-md border border-border px-3 py-1.5 text-sm text-fg transition hover:bg-surface"
      >
        Sign out
      </button>
    </header>
  );
}
