"use client";

import { useAuth } from "@/hooks/useAuth";

export function AppHeader() {
  const { user, signOut } = useAuth();

  return (
    <header className="flex h-14 items-center justify-end border-b border-[#d9c9ad] bg-[#fdf8ec] px-6 shrink-0">
      {user && (
        <div className="flex items-center gap-3">
          {user.picture ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.picture}
              alt={user.name ?? user.email}
              className="size-7 rounded-full object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className="grid size-7 place-items-center rounded-full bg-[#5a3825] font-serif text-xs text-[#fdf8ec]">
              {(user.name ?? user.email ?? "?")[0].toUpperCase()}
            </span>
          )}
          <span className="hidden text-sm text-[#2a1a10] sm:block">
            {user.name ?? user.email}
          </span>
          <button
            type="button"
            onClick={signOut}
            className="rounded-lg border border-[#d9c9ad] px-3 py-1 font-mono text-xs uppercase tracking-wider text-[#7a6553] transition hover:border-[#5a3825] hover:text-[#5a3825]"
          >
            Sign out
          </button>
        </div>
      )}
    </header>
  );
}
