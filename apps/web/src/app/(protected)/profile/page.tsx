"use client";

import { useAuth } from "@/hooks/useAuth";
import { TINT } from "@/components/site/theme";

export default function ProfilePage() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-xl px-6 py-10">
        <div className="h-32 animate-pulse rounded-2xl bg-[#2a1a10]/5" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-6 py-10">
      <h1 className="mb-6 font-serif text-2xl font-semibold tracking-tight text-[#2a1a10]">
        Profile
      </h1>

      <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-6 shadow-sm backdrop-blur-sm">
        <div className="flex items-center gap-4">
          {user?.picture ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.picture} alt="" className="size-16 rounded-full border-2 border-white shadow" />
          ) : (
            <span
              className="grid size-16 place-items-center rounded-full text-xl font-bold text-[#f5ecdc]"
              style={{ background: TINT }}
            >
              {user?.name?.[0]?.toUpperCase() ?? "?"}
            </span>
          )}
          <div>
            <p className="font-semibold text-[#2a1a10]">{user?.name ?? "—"}</p>
            <p className="text-sm text-[#2a1a10]/60">{user?.email ?? "—"}</p>
          </div>
        </div>

        <div className="mt-6 border-t border-[#2a1a10]/10 pt-6">
          <p className="text-sm text-[#2a1a10]/50">
            Profile editing and LinkedIn import will be available in a future update.
          </p>
        </div>
      </div>
    </div>
  );
}
