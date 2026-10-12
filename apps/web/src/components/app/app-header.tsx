"use client";

import { useAuth } from "@/hooks/useAuth";
import { TINT } from "@/components/site/theme";

export function AppHeader() {
  const { user, signOut } = useAuth();

  return (
    <header className="flex h-14 items-center justify-between border-b border-[#2a1a10]/10 bg-[#fbf6ea]/80 px-4 backdrop-blur-sm">
      <div className="flex items-center gap-2 text-sm font-medium text-[#2a1a10]/60 lg:hidden">
        <span
          className="grid size-6 place-items-center rounded-md font-serif text-xs text-[#f5ecdc]"
          style={{ background: TINT }}
        >
          R
        </span>
        Renzoa
      </div>
      <div className="hidden lg:block" />
      <div className="flex items-center gap-3">
        {user && (
          <div className="flex items-center gap-2">
            {user.picture ? (
              <img
                src={user.picture}
                alt={user.name ?? user.email}
                className="size-7 rounded-full object-cover"
              />
            ) : (
              <span
                className="grid size-7 place-items-center rounded-full text-xs font-semibold text-[#f5ecdc]"
                style={{ background: TINT }}
              >
                {(user.name ?? user.email).charAt(0).toUpperCase()}
              </span>
            )}
            <span className="hidden text-sm text-[#2a1a10]/70 sm:inline">
              {user.name ?? user.email}
            </span>
          </div>
        )}
        <button
          type="button"
          onClick={signOut}
          className="rounded-full border border-[#2a1a10]/15 px-3 py-1 text-xs text-[#2a1a10]/60 transition hover:bg-white/60 hover:text-[#2a1a10]"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
