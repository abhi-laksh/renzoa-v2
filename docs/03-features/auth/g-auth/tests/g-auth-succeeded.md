---
id: "test-g-auth-succeeded"
type: "test"
name: "Google sign-in succeeds (new + returning)"
status: "draft"
test_type: "integration"
summary: "End-to-end sign-in via tRPC against a mocked JWKS endpoint. Asserts user row + sessionToken."
keywords: ["auth", "google", "happy-path"]
updated: "2026-04-26"
tags: ["test", "auth"]
---

## Overview

Cover the happy path twice: once as a brand new sub (insert), once as a returning sub (update).

## What Is Being Tested

`auth.googleSignIn` in [[apps/api/src/features/auth/router.ts]] driving [[apps/api/src/features/auth/service.ts]].

## Test Cases

- New sub → returns `{ sessionToken, user }`; `users` row exists.
- Same sub second call → returns the same `user.id`; row count unchanged.
- Returned `sessionToken` verifies via the same code path used by [[apps/api/src/middleware/auth.ts]].

## Pass Criteria

User row stable on `googleSub`; session token round-trips.

## Failure Criteria

Duplicate user, missing token, or invalid signature.

## Setup / Preconditions

- Mock JWKS endpoint with a known signing keypair.
- D1 migrated.
- `GOOGLE_CLIENT_ID`, `JWT_SECRET` set in test env.

## How to Run

`pnpm --filter api test -- features/auth`

## Related Code

- [[apps/api/src/features/auth/router.ts]]
- [[apps/api/src/features/auth/service.ts]]
- [[apps/api/src/middleware/auth.ts]]

## Related Task

[[task-create-or-link-user]], [[task-issue-session]]

## Notes

Run under [[tool-cloudflare-vitest-pool-workers]].
