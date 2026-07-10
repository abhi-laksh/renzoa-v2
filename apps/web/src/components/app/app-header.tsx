"use client";

import { useAuth } from "@/hooks/useAuth";
import { TINT } from "@/components/site/theme";

export function AppHeader() {
  const { user, signOut } = useAuth();

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-[#2a1a10]/10 bg-[#fdf8ec] px-4">
      <div />
      <div className="flex items-center gap-3">
        {user && (
          <span className="hidden text-sm text-[#2a1a10]/60 sm:block">
            {user.email}
          </span>
        )}
        {user?.picture ? (
          <img
            src={user.picture}
            alt={user.name ?? "avatar"}
            className="size-8 rounded-full"
          />
        ) : (
          <span
            className="grid size-8 place-items-center rounded-full text-xs font-semibold text-[#f5ecdc]"
            style={{ background: TINT }}
          >
            {user?.name?.[0]?.toUpperCase() ?? user?.email?.[0]?.toUpperCase() ?? "?"}
          </span>
        )}
        <button
          type="button"
          onClick={() => signOut()}
          className="rounded-full border border-[#2a1a10]/15 px-3 py-1 text-xs text-[#2a1a10]/60 hover:border-[#2a1a10]/30 hover:text-[#2a1a10]"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
