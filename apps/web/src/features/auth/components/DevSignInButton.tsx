"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { trpc } from "@/lib/trpc/client";
import { storeToken } from "@/lib/trpc/links";

// DEV ONLY: bypasses Google OAuth. Hidden in production builds.
export function DevSignInButton() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const utils = trpc.useUtils();
  const [email, setEmail] = useState("dev@example.com");
  const [error, setError] = useState<string | null>(null);

  const signIn = trpc.auth.devSignIn.useMutation({
    onSuccess(data) {
      storeToken(data.sessionToken);
      // The API set the cookie on its own origin (:8787); the Next protected
      // gate reads it on the web origin. In local split-origin dev, drop the
      // session cookie on THIS origin so SSR auth passes. (dev-only, not httpOnly)
      document.cookie = `rz_session=${data.sessionToken}; path=/; max-age=604800; samesite=lax`;
      utils.auth.me.invalidate();
      const next = searchParams.get("next") ?? "/resumes";
      router.replace(next);
    },
    onError(err) {
      setError(err.message);
    },
  });

  if (process.env.NODE_ENV === "production") return null;

  return (
    <div className="mt-4 flex flex-col gap-2 rounded-2xl border border-dashed border-[#2a1a10]/25 bg-white/40 p-4">
      <p className="font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/55">
        Dev sign-in · no Google
      </p>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="dev@example.com"
        className="rounded-full border border-[#2a1a10]/15 bg-white/80 px-4 py-2 text-sm"
      />
      <button
        type="button"
        onClick={() => {
          setError(null);
          signIn.mutate({ email });
        }}
        disabled={signIn.isPending}
        className="rounded-full bg-[#5a3825] px-5 py-2.5 text-sm font-semibold text-[#f5ecdc] transition hover:bg-[#5a3825]/85 disabled:opacity-60"
      >
        {signIn.isPending ? "Signing in…" : "Dev sign in"}
      </button>
      {error && (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
