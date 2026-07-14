"use client";

import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";

export function AppHeader() {
  const { user, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";

  return (
    <header className="flex h-14 items-center justify-end border-b border-[#d9c9ad] bg-[#fdf8ec] px-5">
      <div className="relative" ref={menuRef}>
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          className="flex items-center gap-2.5 rounded-full border border-[#d9c9ad] bg-white/70 px-3 py-1.5 text-sm hover:bg-white transition"
        >
          {user?.picture ? (
            <img
              src={user.picture}
              alt={user.name ?? ""}
              width={24}
              height={24}
              className="size-6 rounded-full object-cover"
            />
          ) : (
            <span className="grid size-6 place-items-center rounded-full bg-[#5a3825] font-serif text-xs text-[#fdf8ec]">
              {initials}
            </span>
          )}
          <span className="max-w-[120px] truncate text-[#2a1a10]">{user?.name ?? user?.email ?? "Account"}</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-full mt-2 w-44 rounded-xl border border-[#d9c9ad] bg-white py-1 shadow-lg z-50">
            <div className="border-b border-[#e9dcc1] px-3 py-2">
              <div className="truncate text-xs font-medium text-[#2a1a10]">{user?.name}</div>
              <div className="truncate text-[10px] text-[#7a6553]">{user?.email}</div>
            </div>
            <button
              type="button"
              onClick={() => { setMenuOpen(false); signOut(); }}
              className="flex w-full items-center gap-2 px-3 py-2 text-sm text-[#7a6553] hover:bg-[#f5ece0] hover:text-[#2a1a10] transition"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
