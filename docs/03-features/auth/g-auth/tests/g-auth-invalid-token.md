---
id: "test-g-auth-invalid-token"
type: "test"
name: "Google sign-in rejects invalid / expired tokens"
status: "draft"
test_type: "unit"
summary: "Unit-tests `verifyGoogleIdToken` with bad signature, wrong aud, wrong iss, expired, missing email_verified."
keywords: ["auth", "google", "negative"]
updated: "2026-04-26"
tags: ["test", "auth"]
---

## Overview

Negative-path coverage of `verifyGoogleIdToken`.

## What Is Being Tested

`verifyGoogleIdToken` in [[apps/api/src/features/auth/service.ts]] (and helpers in [[apps/api/src/features/auth/google-jwks.ts]]).

## Test Cases

- Bad signature → throws.
- `iss !== accounts.google.com` → throws.
- `aud !== GOOGLE_CLIENT_ID` → throws.
- `exp < now - 60s` → throws.
- `email_verified !== true` → throws.

## Pass Criteria

Each case throws the typed error mapped to `UNAUTHORIZED` at the router layer.

## Failure Criteria

Any case returns claims or a non-typed error.

## Setup / Preconditions

Test keypair; helper that mints tokens with arbitrary claims.

## How to Run

`pnpm --filter api test -- features/auth`

## Related Code

- [[apps/api/src/features/auth/service.ts]]
- [[apps/api/src/features/auth/google-jwks.ts]]

## Related Task

[[task-verify-google-id-token]]

## Notes

Covers [[ec-invalid-g-auth-token]] and [[ec-expired-g-auth-token]].
