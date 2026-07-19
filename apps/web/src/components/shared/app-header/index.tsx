"use client";

import { useAuth } from "@/hooks/useAuth";

export function AppHeader() {
  const { user, signOut } = useAuth();

  return (
    <header className="flex h-14 items-center justify-between border-b border-neutral-100 bg-white px-5">
      <div />
      <div className="flex items-center gap-3">
        {user && (
          <span className="text-sm text-neutral-500">
            {user.email}
          </span>
        )}
        <button
          type="button"
          onClick={signOut}
          className="rounded-full border border-neutral-200 px-3 py-1 text-xs font-medium text-neutral-600 transition hover:bg-neutral-50"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
