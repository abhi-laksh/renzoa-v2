"use client";

import { useAuth } from "@/hooks/useAuth";
import { TINT } from "@/components/site/theme";

export function AppHeader() {
  const { user, signOut } = useAuth();

  return (
    <header className="flex h-14 items-center justify-between border-b border-[#2a1a10]/10 bg-white/80 px-6 backdrop-blur">
      <div />
      <div className="flex items-center gap-3">
        {user && (
          <span className="text-sm text-[#2a1a10]/65 hidden sm:inline">
            {user.email}
          </span>
        )}
        <button
          type="button"
          onClick={signOut}
          className="rounded-full px-3 py-1.5 text-xs font-semibold text-[#f5ecdc] transition hover:opacity-90"
          style={{ background: TINT }}
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
