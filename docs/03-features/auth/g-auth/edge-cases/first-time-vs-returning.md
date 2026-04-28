---
id: "ec-first-time-vs-returning"
type: "edge-case"
name: "First-time vs returning sign-in"
status: "open"
summary: "Same procedure handles both create and login. Behaviour must be indistinguishable to the client other than `user.createdAt`."
keywords: ["users", "signup", "login"]
updated: "2026-04-26"
tags: ["edge-case", "auth"]
---

## Overview

There is no separate `signUp` and `signIn` — `auth.googleSignIn` does both.

## Scenario

A new `googleSub` arrives (sign-up) vs an existing one (sign-in).

## Why It Happens

By design — Google handles the onboarding UX; we only see the verified token.

## Expected Behavior

Identical response shape. Server should not leak whether the account is new (no `isNew` flag in default response) unless the client opts in.

## Failure Behavior

Disclosing account existence allows enumeration; failing to onboard leaves orphan tokens.

## Impacted Feature

[[feature-g-auth]]

## Impacted Code / Files

- [[apps/api/src/features/auth/service.ts]]
- [[apps/api/src/features/auth/repository.ts]]

## Test Coverage

[[test-g-auth-succeeded]]

## Mitigation / Handling

Single code path through `upsertByGoogleSub` then `signSession`.

## Notes

Future analytics: emit a server-side event distinguishing the two; do not return it in the response.
