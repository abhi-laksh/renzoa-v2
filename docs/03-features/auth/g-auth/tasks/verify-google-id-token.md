---
id: "task-verify-google-id-token"
type: "task"
name: "Verify Google ID token (Web Crypto)"
status: "planned"
priority: "p0"
summary: "Verify a client-supplied Google ID token against Google's JWKS using Web Crypto inside [[apps/api/src/features/auth/service.ts]]. Cache JWKS in KV."
assigned_to: ""
est: "1d"
breaking_change: false
decision: "Web Crypto only — no jsonwebtoken (Node-only)."
keywords: ["google", "jwt", "web-crypto", "jwks"]
updated: "2026-04-26"
tags: ["task", "auth"]
---

## Overview

Implement `verifyGoogleIdToken(idToken)` returning `{ sub, email, emailVerified, name?, picture? }` or throwing a typed `UnauthorizedError`.

---

## Why

Without verification any client could forge an identity. This is the security root of the system.

---

## Parent Feature

[[feature-g-auth]]

---

## Implementation Plan

1. Fetch Google JWKS from `https://www.googleapis.com/oauth2/v3/certs`; cache in [[tool-cf-kv]] keyed by `kid` for ~1h.
2. Decode the ID token header to get `kid`; load the matching JWK.
3. Import the JWK with `crypto.subtle.importKey('jwk', jwk, { name:'RSASSA-PKCS1-v1_5', hash:'SHA-256' }, false, ['verify'])`.
4. Verify signature over `header.payload`.
5. Validate claims: `iss in {'https://accounts.google.com','accounts.google.com'}`, `aud === GOOGLE_CLIENT_ID`, `exp > now`, `email_verified === true`.
6. Return normalised user info.

---

## Subtasks

None.

---

## Files to Change

- [[apps/api/src/features/auth/service.ts]]
- [[apps/api/src/features/auth/google-jwks.ts]] — new helper.
- [[apps/api/src/adapters/kv.ts]] — JWKS cache helpers.

---

## Code References

- [[apps/api/src/features/auth/service.ts]]
- [[apps/api/src/features/auth/google-jwks.ts]]

---

## Related Tests

- [[test-g-auth-succeeded]]
- [[test-g-auth-invalid-token]]

---

## Blockers

None.

---

## Done Criteria

- Valid token returns claims; invalid token throws.
- JWKS cache hits do not re-fetch.
- Handles [[ec-invalid-g-auth-token]] and [[ec-expired-g-auth-token]].

---

## Notes

- Pin `GOOGLE_CLIENT_ID` via env; never accept from request.
