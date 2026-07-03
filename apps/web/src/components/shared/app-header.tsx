"use client";

import Link from "next/link";
import { brand } from "@/components/landing/content";
import { HEAD, TINT } from "@/components/site/theme";
import { useAuth } from "@/hooks/useAuth";

export function AppHeader() {
  const { user, signOut } = useAuth();

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-[#2a1a10]/10 bg-[#fdf8f0] px-6">
      <Link href="/resumes" className="flex items-center gap-2">
        <span
          className="grid size-7 place-items-center rounded-md font-serif text-sm text-[#f5ecdc]"
          style={{ background: TINT }}
        >
          R
        </span>
        <span className={`${HEAD} text-lg`}>{brand.name}</span>
      </Link>

      <div className="flex items-center gap-3">
        {user && (
          <span className="hidden text-sm text-[#2a1a10]/60 sm:block">
            {user.name ?? user.email}
          </span>
        )}
        <button
          type="button"
          onClick={signOut}
          className="rounded-full border border-[#2a1a10]/15 px-3 py-1 text-xs text-[#2a1a10]/60 transition hover:bg-white hover:text-[#2a1a10]"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
