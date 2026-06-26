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
    <div className="flex flex-col gap-2.5 rounded-2xl border-2 border-dashed border-[#5a3825]/40 bg-[#5a3825]/[0.06] p-4">
      <p className="font-mono text-[10px] uppercase tracking-widest text-[#5a3825]">
        ⚡ Dev mode · skip Google, sign in instantly
      </p>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="dev@example.com"
        aria-label="Dev sign-in email"
        className="rounded-full border border-[#2a1a10]/15 bg-white px-4 py-2.5 text-sm"
      />
      <button
        type="button"
        onClick={() => {
          setError(null);
          signIn.mutate({ email });
        }}
        disabled={signIn.isPending}
        className="cursor-pointer rounded-full bg-[#5a3825] px-5 py-3 text-sm font-bold text-[#f5ecdc] transition hover:bg-[#5a3825]/85 disabled:opacity-60"
      >
        {signIn.isPending ? "Signing in…" : "Dev sign in (no Google) →"}
      </button>
      {error && (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
