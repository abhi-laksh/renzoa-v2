"use client";

import { useAuth } from "@/hooks/useAuth";
import { TINT } from "@/components/site/theme";
import { useState } from "react";

export function AppHeader() {
  const { user, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const initial = user?.name?.charAt(0).toUpperCase() ?? user?.email?.charAt(0).toUpperCase() ?? "?";

  return (
    <header className="flex h-14 items-center justify-end border-b border-[#d9c9ad] bg-[#fbf6ea] px-4">
      <div className="relative">
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          className="flex items-center gap-2 rounded-full pr-1 pl-1 py-1 transition hover:bg-[#2a1a10]/8"
        >
          <span
            className="grid size-8 place-items-center rounded-full font-serif text-sm text-[#f5ecdc]"
            style={{ background: TINT }}
          >
            {initial}
          </span>
          {user?.name && (
            <span className="hidden text-sm text-[#2a1a10] sm:block">{user.name}</span>
          )}
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="text-[#2a1a10]/50" aria-hidden>
            <path d="M2 4 L6 8 L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        {menuOpen && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setMenuOpen(false)}
              aria-hidden
            />
            <div className="absolute right-0 top-full z-20 mt-1.5 w-48 rounded-xl border border-[#d9c9ad] bg-[#fbf6ea] py-1 shadow-lg">
              {user && (
                <div className="border-b border-[#d9c9ad] px-4 py-2.5">
                  <p className="text-xs font-medium text-[#2a1a10]">{user.name}</p>
                  <p className="mt-0.5 truncate text-[11px] text-[#2a1a10]/55">{user.email}</p>
                </div>
              )}
              <button
                type="button"
                onClick={() => { setMenuOpen(false); signOut(); }}
                className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-[#2a1a10]/70 transition hover:bg-[#2a1a10]/8 hover:text-[#2a1a10]"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                  <path d="M5 2H3a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h2" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
                  <path d="M9 10 L13 7 L9 4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                  <line x1="5" y1="7" x2="13" y2="7" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
                </svg>
                Sign out
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
