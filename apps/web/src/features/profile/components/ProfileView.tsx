"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";

interface User {
  id: string;
  email: string;
  name: string | null;
  picture: string | null;
}

interface Props {
  user: User;
}

export function ProfileView({ user }: Props) {
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [syncStatus, setSyncStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [syncError, setSyncError] = useState("");

  const syncMut = trpc.linkedin.sync.useMutation({
    onSuccess() {
      setSyncStatus("done");
    },
    onError(err) {
      setSyncError(err.message);
      setSyncStatus("error");
    },
  });

  function handleSync(e: React.FormEvent) {
    e.preventDefault();
    setSyncStatus("loading");
    setSyncError("");
    syncMut.mutate({ url: linkedinUrl.trim() });
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-white/70 bg-white/55 p-8 backdrop-blur">
        <h2 className="font-mono text-xs uppercase tracking-widest text-[#2a1a10]/50">Account</h2>
        <div className="mt-4 flex items-center gap-4">
          {user.picture ? (
            <img src={user.picture} alt="" className="size-14 rounded-full" />
          ) : (
            <div
              className="grid size-14 place-items-center rounded-full font-serif text-xl text-[#f5ecdc]"
              style={{ background: TINT }}
            >
              {(user.name ?? user.email).charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <div className="font-semibold">{user.name ?? "—"}</div>
            <div className="text-sm text-[#2a1a10]/60">{user.email}</div>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-white/70 bg-white/55 p-8 backdrop-blur">
        <h2 className="font-mono text-xs uppercase tracking-widest text-[#2a1a10]/50">LinkedIn import</h2>
        <p className="mt-2 text-sm text-[#2a1a10]/60">
          Paste your public LinkedIn profile URL to automatically create a resume from your profile.
        </p>
        {syncStatus === "done" ? (
          <div className="mt-5 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            ✓ LinkedIn imported. Check your resumes.
          </div>
        ) : (
          <form onSubmit={handleSync} className="mt-5 flex gap-3">
            <input
              type="url"
              required
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              placeholder="https://linkedin.com/in/your-handle"
              className="flex-1 rounded-xl border border-[#2a1a10]/15 bg-white/70 px-4 py-2.5 text-sm placeholder:text-[#2a1a10]/30 focus:outline-none focus:ring-2 focus:ring-[#5a3825]/30"
            />
            <button
              type="submit"
              disabled={syncStatus === "loading"}
              className="shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold text-[#f5ecdc] transition disabled:opacity-60"
              style={{ background: TINT }}
            >
              {syncStatus === "loading" ? "Importing…" : "Import"}
            </button>
          </form>
        )}
        {syncError && <p className="mt-3 text-sm text-red-600">{syncError}</p>}
      </div>
    </div>
  );
}
