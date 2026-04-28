---
id: "tool-google-auth-client"
type: "tool"
name: "@react-oauth/google"
status: "adopted"
summary: "Google Identity Services wrapper for [[web]]. Renders the GIS button, returns a Google ID token, which web POSTs to [[feature-g-auth]] on [[api]] to receive a session cookie."
category: "library"
version: "latest"
docs: "https://github.com/MomenSherif/react-oauth"
keywords: ["google-oauth", "gis", "auth", "id-token"]
updated: "2026-04-27"
tags: ["tool", "frontend", "web", "auth"]
---

## Overview

`@react-oauth/google` is a thin React wrapper over Google Identity Services (GIS). It renders the official Google sign-in button and surfaces the credential response as an ID token. [[web]] forwards that ID token to [[feature-g-auth]] on [[api]], which verifies it server-side and sets an httpOnly session cookie.

---

## Purpose

- Drop-in GIS button with React ergonomics.
- Returns a real Google-signed ID token that [[api]] can verify against Google's JWKS — no plaintext credentials touch our code.

---

## Where Used

- [[web]] — `GoogleSignInButton` at [[apps/web/features/auth/components/GoogleSignInButton.tsx]], rendered on [[apps/web/app/(public)/login/page.tsx]]. See [[feature-g-auth]].

---

## Setup

- Install: `pnpm --filter web add @react-oauth/google`.
- Wrap the app once (in a client island near the root) with `<GoogleOAuthProvider clientId={env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}>`.
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID` matches the `GOOGLE_CLIENT_ID` on [[api]] (see [[api-infra]]).

---

## Common Usage

```tsx
'use client';
import { GoogleLogin } from '@react-oauth/google';
import { useRouter, useSearchParams } from 'next/navigation';

export function GoogleSignInButton() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get('next') ?? '/resumes';
  const signIn = trpc.auth.googleSignIn.useMutation({
    onSuccess: () => router.replace(next),
  });

  return (
    <GoogleLogin
      onSuccess={(res) => res.credential && signIn.mutate({ idToken: res.credential })}
      onError={() => toast.error('Google sign-in failed')}
    />
  );
}
```

Flow:

1. User clicks Google button → GIS popup → returns `{ credential: <idToken> }`.
2. `auth.googleSignIn({ idToken })` POSTs to [[apps/api/src/features/auth/router.ts]].
3. [[api]] verifies token, upserts user, sets `Set-Cookie: rz_session=...; Domain=.renzoa.app; HttpOnly; Secure; SameSite=Lax`.
4. tRPC response succeeds; web redirects to `next` (default `/resumes`).
5. Subsequent tRPC calls send the cookie automatically (`credentials: 'include'`).

---

## Config

- `GoogleOAuthProvider` clientId = `NEXT_PUBLIC_GOOGLE_CLIENT_ID`.
- Authorised JavaScript origins in Google Cloud Console must match `web` origins (`https://renzoa.app`, `https://web-dev.renzoa.app`, `http://localhost:3000`).

---

## Limitations

- Popup-blocker sensitivity — GIS handles most cases, but iframe-embedded contexts can fail.
- One Google client id per env — rotating is a real procedure (Google Cloud Console + envs on both [[web]] and [[api]]).

---

## Alternatives

- **Direct GIS script tag** — no React ergonomics; more boilerplate.
- **NextAuth.js** — too heavy; we've already built session handling on [[api]].

---

## Notes

- The session JWT is **never** read by JS — it's an httpOnly cookie set by [[api]]. See [[feature-g-auth]].
- For the flow end-to-end, see [[arch-system]] auth flow + [[web-arch]] auth gating.
