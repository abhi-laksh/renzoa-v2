---
id: "feature-g-auth"
type: "feature"
name: "Google Auth (sign-up / sign-in)"
status: "planned"
priority: "p0"
summary: "Server-side Google ID token verification used to sign users in or up. Issues a Renzoa session JWT (Web Crypto) for subsequent authenticated calls to api."
domain: "auth"
owner: "platform"
parent: ""
impact: "Gates every authenticated route and tRPC procedure on api. Required before any upload, parse, tailoring, or jobs feature is usable."
decision: "Verify Google ID tokens server-side (no popup-redirect flow on the api side); issue a short-lived Renzoa session JWT signed via Web Crypto."
keywords: ["auth", "google-oauth", "jwt", "session", "web-crypto"]
updated: "2026-04-26"
tags: ["feature", "auth"]
---

## Overview

`g-auth` is the only sign-up / sign-in path in Renzoa v2. The web client obtains a Google ID token via Google Sign-In and POSTs it to a tRPC `auth.googleSignIn` procedure on [[api]]. The server verifies the token against Google's certs, looks up or creates a `users` row, and returns a Renzoa-issued session JWT. All other features depend on this.

---

## Problem

Without server-verified identity there is no way to attribute uploads, resumes, jobs, or tailored artifacts to a user, and no way to authorise tRPC procedures or `/upload/*` routes. Trusting client-side Google identity is unacceptable.

---

## Goal

- Verify Google ID tokens deterministically on the edge with no Node-only crypto deps.
- Create a `users` row on first sign-in; reuse on subsequent sign-ins keyed by Google `sub`.
- Issue a Renzoa session JWT consumed by [[apps/api/src/middleware/auth.ts]].
- Surface clear errors to [[web]] for invalid / expired tokens.

---

## Scope

In:
- `auth.googleSignIn` tRPC procedure on [[api]].
- Google ID token verification (Web Crypto, no `jsonwebtoken`).
- User upsert keyed by `googleSub`.
- Session JWT issuance + verification middleware.

Out:
- Other OAuth providers.
- Refresh-token rotation (session JWT is short-lived; re-sign-in is fine).
- Email/password.

---

## Parent App

[[api]]

---

## Sub-Features

- Auth middleware + session token issuance — embedded here, not split.

---

## Tasks

- [[task-verify-google-id-token]]
- [[task-create-or-link-user]]
- [[task-issue-session]]

---

## Code / File References

- [[apps/api/src/features/auth/router.ts]] — tRPC `auth.googleSignIn`.
- [[apps/api/src/features/auth/service.ts]] — `signInWithGoogle(idToken)`.
- [[apps/api/src/features/auth/repository.ts]] — `upsertByGoogleSub`.
- [[apps/api/src/features/auth/schema.ts]] — Zod input/output, `User` type.
- [[apps/api/src/middleware/auth.ts]] — verifies session JWT, attaches `user` to ctx.
- [[apps/api/src/db/schema.ts]] — `users` table.

---

## Dependencies

- [[api]], [[api-arch]]
- Tools: [[tool-trpc]], [[tool-zod]], [[tool-drizzle-orm]], [[tool-cf-d1-db]], [[tool-nanoid]]
- External: Google OAuth (ID token endpoint + JWKS).

---

## Done Criteria

- A valid Google ID token returns `{ sessionToken, user }`.
- An invalid/expired token returns a typed tRPC error (`UNAUTHORIZED`).
- New Google `sub` creates a `users` row; existing `sub` reuses it.
- Subsequent tRPC calls with `Authorization: Bearer <sessionToken>` populate `ctx.user`.
- Tests in [[test-g-auth-succeeded]], [[test-g-auth-invalid-token]], [[test-g-auth-failed]] pass.

---

## Web Surface

Surfaced in [[web]] under [[apps/web/app/(public)/login/page.tsx]] (public route, but `dynamic = 'force-dynamic'` — not ISR).

- Routes: `/login` (public, dynamic). After success: redirect to `next` query param (default `/resumes`).
- Components:
  - [[apps/web/features/auth/components/GoogleSignInButton.tsx]] — uses [[tool-google-auth-client]] (`@react-oauth/google`); fires `auth.googleSignIn` on credential.
  - [[apps/web/features/auth/components/AuthGate.tsx]] — optional client-side guard.
- Auth gate (the system-level enforcement):
  - [[apps/web/app/(protected)/layout.tsx]] — server component that reads `rz_session` cookie via [[apps/web/lib/auth/cookie.ts]] and redirects to `/login` if absent. See [[web-arch]].
- Hooks: [[apps/web/hooks/useAuth.ts]] — `auth.me` query, `signOut`.
- tRPC procedures consumed: `auth.googleSignIn`, `auth.me`, `auth.signOut` — all on [[apps/api/src/features/auth/router.ts]].
- Cookie crossing api → web: the httpOnly `rz_session` cookie is set on the shared parent domain `.renzoa.app`. See [[web-infra]].
- Tests: [[test-login-flow-web]]. Edge case: [[ec-expired-session-protected]].

## Notes

- Pin Google JWKS URL; cache certs in [[tool-cf-kv]] with short TTL.
- Use `crypto.subtle` for both Google JWT verify and Renzoa session sign/verify.
- Session JWT TTL: ~7 days. No refresh token; re-sign-in instead.
- Strategy pattern is **not** used here — single provider.
