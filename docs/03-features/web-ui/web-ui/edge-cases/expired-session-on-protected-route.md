---
id: "ec-expired-session-protected"
type: "edge-case"
name: "Expired session while on a protected route"
status: "open"
summary: "Session JWT expires (or is revoked) while the user is mid-session inside [[apps/web/app/(protected)/]]. tRPC calls start returning UNAUTHORIZED. We must surface a single toast, redirect to login with `next`, and not loop."
keywords: ["session", "expired", "auth", "unauthorized", "redirect"]
updated: "2026-04-27"
tags: ["edge-case", "web-ui", "auth"]
---

## Overview

The Renzoa session JWT (issued by [[feature-g-auth]] and stored as the `rz_session` httpOnly cookie) has a ~7-day TTL. There is no refresh token — the user must re-sign-in. While the user has the app open, the cookie can expire (or [[api]] can revoke it on rotation). The next tRPC call returns `UNAUTHORIZED`. The UI must respond cleanly: one toast, redirect to `/login?next=<currentPath>`, and avoid a loop where the redirect itself triggers another tRPC call that errors again.

---

## Scenario

- User is editing a resume on `/resumes/<id>/edit`.
- The session cookie expires (or [[api]] returns `UNAUTHORIZED` for any reason — JWT secret rotated, user signed out from another device).
- The next mutation (`resume.update` from autosave) returns `TRPCError({ code: 'UNAUTHORIZED' })`.

---

## Why It Happens

- JWT `exp` claim hits.
- [[api]] middleware ([[apps/api/src/middleware/auth.ts]]) returns 401 before the procedure runs.
- React Query / tRPC retries by default — without a guard, this triggers multiple toasts and burns retry budget.

---

## Expected Behavior

- A single toast: "Session expired. Please sign in again."
- Redirect to `/login?next=/resumes/<id>/edit`.
- After successful sign-in, return to the same path with the editor's draft preserved (via `useEditorStore` in-memory until tab unloads — there is no localStorage-side persist on editor; document this trade-off).
- No second toast; no retry loop.

---

## Failure Behavior

If unhandled:

- Multiple toasts from concurrent in-flight queries each erroring.
- Autosave loops, each retry hitting the api with the same dead cookie (rate-limit risk).
- User sees an indeterminate "saving…" state forever.

---

## Impacted Feature

[[feature-web-ui]]; surfaces inside any `(protected)` route — especially the editor where autosave fires repeatedly.

---

## Impacted Code / Files

- [[apps/web/lib/trpc/links.ts]] — global error link / `QueryCache.onError`.
- [[apps/web/lib/trpc/Provider.tsx]] — `QueryClient` config (retry rules).
- [[apps/web/hooks/useAuth.ts]] — `signOut()` + redirect helper.
- [[apps/web/app/(protected)/layout.tsx]] — initial server-side auth gate (cold-load case).

---

## Test Coverage

[[test-login-flow-web]] covers the happy login. A dedicated mid-session expiry test is recommended (mock tRPC link to return UNAUTHORIZED on the next call).

---

## Mitigation / Handling

- In [[apps/web/lib/trpc/Provider.tsx]]:
  - `QueryCache.onError` and `MutationCache.onError`: if `err.data?.code === 'UNAUTHORIZED'`, call a singleton `handleUnauthorized()`.
  - `handleUnauthorized()`:
    - `useToastStore.getState().push({ id: 'auth-expired', kind: 'error', message: 'Session expired…' })` — the **stable id** dedupes concurrent calls so only one toast renders.
    - `queryClient.cancelQueries()` — stop the storm.
    - `router.replace('/login?next=' + encodeURIComponent(window.location.pathname + window.location.search))`.
- React Query `retry` rule: never retry on `UNAUTHORIZED` (see [[tool-tanstack-react-query]]).
- Autosave hook (`useAutosave`) consults `useAuth().isAuthenticated` before scheduling — once unauthenticated, stop scheduling.

---

## Notes

- The editor draft lives in memory only (`useEditorStore`, not persisted) — re-signing in returns the user to the route but the draft is gone. Acceptable for v1; revisit if users complain.
- For the cold-load case (user opens a protected URL with no cookie), the server-component layout gate handles it — no need for client-side handling there.
