"use client";

import { useAuth } from "@/hooks/useAuth";

export function AppHeader() {
  const { user, signOut } = useAuth();
  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-[#2a1a10]/10 bg-[#fbf6ea] px-6">
      <div />
      <div className="flex items-center gap-4">
        {user && (
          <span className="text-sm text-[#2a1a10]/70">{user.email}</span>
        )}
        <button
          type="button"
          onClick={signOut}
          className="text-sm text-[#2a1a10]/50 hover:text-[#2a1a10]"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
