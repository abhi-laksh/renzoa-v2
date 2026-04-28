---
id: "test-login-flow-web"
type: "test"
name: "Login flow (Vitest browser)"
status: "draft"
test_type: "integration"
summary: "Browser-mode test exercising the Google sign-in flow end-to-end on [[web]]: GIS button → mocked tRPC `auth.googleSignIn` → cookie set → redirect to `next` → protected route renders."
keywords: ["login", "google-oauth", "vitest-browser", "redirect"]
updated: "2026-04-27"
tags: ["test", "web-ui", "auth"]
---

## Overview

Verifies that clicking the Google sign-in button on [[apps/web/app/(public)/login/page.tsx]] triggers `auth.googleSignIn`, sets the session cookie, and redirects to the `next` query param (defaulting to `/resumes`).

---

## What Is Being Tested

- [[apps/web/features/auth/components/GoogleSignInButton.tsx]] — credential callback wiring.
- [[apps/web/lib/trpc/client.ts]] — `auth.googleSignIn` mutation + cookie inclusion.
- [[apps/web/hooks/useAuth.ts]] — post-login state.
- The `next` query param honour by `next/navigation` `router.replace`.

---

## Test Cases

- **Happy path:** click button → mocked GIS returns a credential → `auth.googleSignIn` mutation called with `{ idToken: 'fake' }` → cookie returned → router redirects to `/resumes`.
- **`next` honoured:** visit `/login?next=/jobs/new` → after sign-in, router replaces to `/jobs/new`.
- **Sign-in failure:** mocked tRPC returns `UNAUTHORIZED` → toast shown; user stays on `/login`.
- **GIS popup blocked:** `onError` fires → toast shown; user stays on `/login`.

---

## Pass Criteria

- The mutation is called exactly once per click.
- On success, `router.replace` is called with the right path.
- On failure, exactly one toast renders (no double-toast from React strict mode).
- After success, navigating to `/resumes` shows the protected layout (not redirected back to login).

---

## Failure Criteria

- Multiple mutation calls per click → cookie / login race risk.
- Wrong redirect path → user lands somewhere unexpected.
- Toast not rendered on failure → silent error in production.

---

## Setup / Preconditions

- Mock [[tool-google-auth-client]] `<GoogleLogin>` to fire `onSuccess({ credential: 'fake' })` on click.
- Mock the tRPC link to intercept `auth.googleSignIn` and return a synthetic success/failure based on the test case.
- Mock `next/navigation` `useRouter` to capture `replace` calls.
- Render `<GoogleSignInButton />` in isolation and through a mocked `/login` page.

---

## How to Run

```
pnpm --filter web test --run apps/web/features/auth/components/GoogleSignInButton.test.tsx
```

---

## Related Code

- [[apps/web/features/auth/components/GoogleSignInButton.tsx]]
- [[apps/web/app/(public)/login/page.tsx]]
- [[apps/web/lib/trpc/client.ts]]
- [[apps/web/hooks/useAuth.ts]]
- [[feature-g-auth]] (api side)

---

## Related Task

n/a — this is a feature-level test for [[feature-web-ui]] / [[feature-g-auth]].

---

## Notes

- We do **not** test against real Google here — that's a manual smoke before each release.
- The expired-session mid-app case has its own test target (see [[ec-expired-session-protected]]).
