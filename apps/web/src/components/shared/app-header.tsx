"use client";

import Link from "next/link";
import { brand } from "@/components/landing/content";
import { TINT, HEAD } from "@/components/site/theme";
import { useAuth } from "@/hooks/useAuth";

export function AppHeader() {
  const { user, signOut } = useAuth();

  return (
    <header
      className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[#2a1a10]/10 bg-[#fbf6ea]/90 px-4 backdrop-blur"
    >
      <Link href="/resumes" className="flex items-center gap-2">
        <span
          className="grid size-7 place-items-center rounded-md font-serif text-sm text-[#f5ecdc]"
          style={{ background: TINT }}
        >
          R
        </span>
        <span className={`${HEAD} text-base`}>{brand.name}</span>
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
          className="rounded-full px-3 py-1.5 text-xs font-medium text-[#2a1a10]/70 transition hover:bg-[#2a1a10]/8 hover:text-[#2a1a10]"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
