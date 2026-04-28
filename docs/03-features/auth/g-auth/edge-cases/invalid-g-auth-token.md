---
id: "ec-invalid-g-auth-token"
type: "edge-case"
name: "Invalid Google ID token"
status: "open"
summary: "Client supplies a malformed, wrong-issuer, or wrong-audience Google ID token."
keywords: ["google", "jwt", "invalid"]
updated: "2026-04-26"
tags: ["edge-case", "auth"]
---

## Overview

Token cannot be verified — bad signature, wrong `iss`, wrong `aud`, missing claims, or unparseable.

## Scenario

Client posts `{ idToken: '<garbage>' }` or token signed by a different Google client id.

## Why It Happens

User runs an outdated bundle, an attacker probes the endpoint, or the client id env was rotated without redeploying [[web]].

## Expected Behavior

`auth.googleSignIn` throws `UNAUTHORIZED` with code `INVALID_GOOGLE_TOKEN`. No user row is created.

## Failure Behavior

If unhandled: a forged identity could create a `users` row, or a 500 is returned masking the real cause.

## Impacted Feature

[[feature-g-auth]]

## Impacted Code / Files

- [[apps/api/src/features/auth/service.ts]]
- [[apps/api/src/features/auth/google-jwks.ts]]

## Test Coverage

[[test-g-auth-invalid-token]]

## Mitigation / Handling

Strict claim checks (`iss`, `aud`, `exp`, `email_verified`) inside `verifyGoogleIdToken`. Map any thrown error to `UNAUTHORIZED`.

## Notes

Log the failure reason at debug level only; never echo token contents.
