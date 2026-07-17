"use client";

import { useAuth } from "@/hooks/useAuth";
import { TINT } from "@/components/site/theme";
import { useState } from "react";

export function AppHeader() {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="flex h-14 items-center justify-between border-b border-[#2a1a10]/10 bg-[#fbf6ea] px-4">
      <div />

      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-2 rounded-full border border-[#2a1a10]/10 bg-white/60 px-3 py-1.5 text-sm text-[#2a1a10]/70 hover:border-[#2a1a10]/20 hover:text-[#2a1a10] transition-colors"
        >
          {user?.picture ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.picture} alt="" className="size-6 rounded-full" />
          ) : (
            <span
              className="grid size-6 place-items-center rounded-full text-xs font-semibold text-[#f5ecdc]"
              style={{ background: TINT }}
            >
              {user?.name?.[0]?.toUpperCase() ?? "?"}
            </span>
          )}
          <span className="hidden sm:block max-w-[120px] truncate">{user?.name ?? user?.email}</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>

        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <div className="absolute right-0 z-20 mt-2 w-48 rounded-xl border border-[#2a1a10]/10 bg-white/90 py-1 shadow-lg backdrop-blur-sm">
              <div className="border-b border-[#2a1a10]/10 px-3 py-2">
                <p className="text-xs font-medium text-[#2a1a10]">{user?.name}</p>
                <p className="truncate text-[11px] text-[#2a1a10]/50">{user?.email}</p>
              </div>
              <button
                type="button"
                onClick={() => { setOpen(false); signOut(); }}
                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-[#2a1a10]/70 hover:bg-[#2a1a10]/5 hover:text-[#2a1a10] transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                  <polyline points="16 17 21 12 16 7"/>
                  <line x1="21" y1="12" x2="9" y2="12"/>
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
