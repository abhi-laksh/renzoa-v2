"use client";

import { useAuth } from "@/hooks/useAuth";
import { LinkedInUrlForm } from "@/features/linkedin-sync/components/LinkedInUrlForm";
import { TINT } from "@/components/site/theme";

export const dynamic = "force-dynamic";

export default function ProfilePage() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-10 space-y-4">
        <div className="h-8 w-40 animate-pulse rounded-lg bg-[#2a1a10]/8" />
        <div className="h-32 animate-pulse rounded-2xl bg-[#2a1a10]/8" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-10 space-y-8">
      <div>
        <h1 className="font-serif text-2xl tracking-tight text-[#2a1a10]">Profile</h1>
        <p className="mt-1 text-sm text-[#2a1a10]/60">Manage your account and import data.</p>
      </div>

      {/* Account info */}
      <div className="rounded-2xl border border-[#d9c9ad] bg-[#fbf6ea] p-6 space-y-4">
        <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-[#2a1a10]/55">Account</h2>
        <div className="flex items-center gap-4">
          {user?.picture ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.picture}
              alt={user.name ?? ""}
              width={48}
              height={48}
              className="size-12 rounded-full object-cover"
            />
          ) : (
            <span
              className="grid size-12 place-items-center rounded-full font-serif text-xl text-[#f5ecdc]"
              style={{ background: TINT }}
            >
              {user?.name?.charAt(0).toUpperCase() ?? user?.email?.charAt(0).toUpperCase() ?? "?"}
            </span>
          )}
          <div>
            <p className="font-semibold text-[#2a1a10]">{user?.name ?? "—"}</p>
            <p className="text-sm text-[#2a1a10]/60">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* LinkedIn import */}
      <div className="rounded-2xl border border-[#d9c9ad] bg-[#fbf6ea] p-6 space-y-4">
        <div>
          <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-[#2a1a10]/55">LinkedIn Import</h2>
          <p className="mt-2 text-sm text-[#2a1a10]/70">
            Import your LinkedIn profile to create a structured resume automatically.
          </p>
        </div>
        <LinkedInUrlForm />
      </div>
    </div>
  );
}
