---
id: "task-issue-session"
type: "task"
name: "Issue and verify Renzoa session JWT"
status: "planned"
priority: "p0"
summary: "Sign a short-lived Renzoa session JWT (HS256 via Web Crypto) on successful sign-in; verify in [[apps/api/src/middleware/auth.ts]]."
assigned_to: ""
est: "0.5d"
breaking_change: false
decision: "HS256 with `JWT_SECRET`; 7-day TTL; no refresh token."
keywords: ["jwt", "session", "web-crypto", "middleware"]
updated: "2026-04-26"
tags: ["task", "auth"]
---

## Overview

Implement `signSession(user)` and `verifySession(token)` using Web Crypto HMAC-SHA-256.

---

## Why

The session token is the bearer of identity for every authenticated request and tRPC procedure.

---

## Parent Feature

[[feature-g-auth]]

---

## Implementation Plan

1. `signSession(user)`: build JWT `{ sub: user.id, email, iat, exp = iat + 7d }`; sign via `crypto.subtle.sign('HMAC', key, data)`; base64url-encode.
2. `verifySession(token)`: parse, recompute signature, compare with constant-time check, validate `exp`.
3. Wire into [[apps/api/src/middleware/auth.ts]] — extract `Authorization: Bearer <token>`, verify, attach `ctx.user`.
4. Add tRPC `protectedProcedure` (in [[apps/api/src/trpc/trpc.ts]]) that throws `UNAUTHORIZED` if `ctx.user` missing.

---

## Subtasks

None.

---

## Files to Change

- [[apps/api/src/features/auth/service.ts]] — `signSession`.
- [[apps/api/src/middleware/auth.ts]] — verify + attach.
- [[apps/api/src/trpc/trpc.ts]] — `protectedProcedure`.

---

## Code References

- [[apps/api/src/features/auth/service.ts]]
- [[apps/api/src/middleware/auth.ts]]
- [[apps/api/src/trpc/trpc.ts]]

---

## Related Tests

- [[test-g-auth-succeeded]]
- [[test-g-auth-failed]]

---

## Blockers

- [[task-create-or-link-user]]

---

## Done Criteria

- `auth.googleSignIn` returns `{ sessionToken, user }`.
- Subsequent calls with `Authorization: Bearer <token>` populate `ctx.user`.
- Tampered or expired tokens → `UNAUTHORIZED`.

---

## Notes

- Constant-time comparison via comparing arrays byte-by-byte to avoid timing attacks.
