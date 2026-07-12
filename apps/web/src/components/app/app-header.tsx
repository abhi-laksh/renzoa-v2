"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { TINT } from "@/components/site/theme";

export function AppHeader() {
  const { user, signOut } = useAuth();

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-[#2a1a10]/10 bg-[#fbf6ea] px-4">
      <Link href="/resumes" className="flex items-center gap-2">
        <span
          className="grid size-7 place-items-center rounded-md font-serif text-sm text-[#f5ecdc]"
          style={{ background: TINT }}
        >
          R
        </span>
        <span className="font-serif text-lg tracking-tight text-[#2a1a10]">Renzoa</span>
      </Link>

      <div className="flex items-center gap-3">
        {user && (
          <span className="hidden text-sm text-[#2a1a10]/60 sm:block">
            {user.email}
          </span>
        )}
        <button
          onClick={signOut}
          className="rounded-lg border border-[#2a1a10]/15 bg-white/60 px-3 py-1.5 text-xs font-medium text-[#2a1a10]/70 transition hover:bg-white hover:text-[#2a1a10]"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
