"use client";

import { useGoogleLogin } from "@react-oauth/google";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { trpc } from "@/lib/trpc/client";
import { storeToken } from "@/lib/trpc/links";

export function GoogleSignInButton() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const utils = trpc.useUtils();
  const [error, setError] = useState<string | null>(null);

  const signIn = trpc.auth.googleSignIn.useMutation({
    onSuccess(data) {
      storeToken(data.sessionToken);
      utils.auth.me.invalidate();
      const next = searchParams.get("next") ?? "/resumes";
      router.replace(next);
    },
    onError(err) {
      setError(err.message);
    },
  });

  const login = useGoogleLogin({
    flow: "auth-code",
    onSuccess({ code }) {
      setError(null);
      signIn.mutate({ code });
    },
    onError() {
      setError("Google sign-in failed");
    },
  });

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <button
        type="button"
        onClick={() => login()}
        disabled={signIn.isPending}
        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-border bg-surface px-5 py-2.5 text-sm font-medium text-fg transition-colors duration-150 hover:border-border-strong disabled:cursor-not-allowed disabled:opacity-60"
      >
        <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden>
          <path
            fill="#FFC107"
            d="M43.6 20.5H42V20H24v8h11.3C33.7 32.4 29.3 35.5 24 35.5c-6.3 0-11.5-5.2-11.5-11.5S17.7 12.5 24 12.5c2.9 0 5.6 1.1 7.6 2.9l5.7-5.7C33.8 6.4 29.1 4.5 24 4.5 13.2 4.5 4.5 13.2 4.5 24S13.2 43.5 24 43.5c10.8 0 19.5-8.7 19.5-19.5 0-1.2-.1-2.3-.4-3.5z"
          />
          <path
            fill="#FF3D00"
            d="M6.3 14.7l6.6 4.8C14.7 16 18.9 12.5 24 12.5c2.9 0 5.6 1.1 7.6 2.9l5.7-5.7C33.8 6.4 29.1 4.5 24 4.5 16.4 4.5 9.8 8.8 6.3 14.7z"
          />
          <path
            fill="#4CAF50"
            d="M24 43.5c5 0 9.6-1.9 13.1-5l-6.1-5c-2 1.4-4.4 2.2-7 2.2-5.3 0-9.7-3.1-11.3-7.5l-6.5 5C9.7 39.2 16.3 43.5 24 43.5z"
          />
          <path
            fill="#1976D2"
            d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.2-4.3 5.5l6.1 5c4.3-4 6.9-9.9 6.9-16 0-1.2-.1-2.3-.4-3.5z"
          />
        </svg>
        Continue with Google
      </button>
      {signIn.isPending && (
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">
          Signing you in…
        </p>
      )}
      {error && (
        <p role="alert" className="text-center text-[13px] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
