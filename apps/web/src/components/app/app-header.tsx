"use client";

import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

export function AppHeader() {
  const { user, signOut, isLoading } = useAuth();

  return (
    <header className="flex h-14 items-center justify-end border-b border-[var(--border)] bg-[var(--surface)] px-4 gap-3">
      {!isLoading && user && (
        <>
          <span className="hidden text-sm text-[var(--muted)] sm:inline">
            {user.email}
          </span>
          <button
            type="button"
            onClick={signOut}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-medium transition",
              "border border-[var(--border)] text-[var(--fg)] hover:bg-[var(--border)]/40",
            )}
          >
            Sign out
          </button>
        </>
      )}
    </header>
  );
}
