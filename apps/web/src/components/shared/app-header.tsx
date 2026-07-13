"use client";

import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

export function AppHeader() {
  const { user, signOut, isLoading } = useAuth();

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-surface px-6">
      <div />
      <div className="flex items-center gap-3">
        {!isLoading && user && (
          <>
            <span className="text-sm text-muted">{user.email}</span>
            <button
              onClick={signOut}
              className={cn(
                "rounded-lg border border-border px-3 py-1.5 text-xs text-muted",
                "transition hover:border-primary hover:text-primary",
              )}
            >
              Sign out
            </button>
          </>
        )}
      </div>
    </header>
  );
}
