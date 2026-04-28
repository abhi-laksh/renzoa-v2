---
id: "ec-email-mismatch-on-link"
type: "edge-case"
name: "Email mismatch on returning sub"
status: "open"
summary: "Same `googleSub` returns with a different email than previously stored."
keywords: ["users", "email", "google"]
updated: "2026-04-26"
tags: ["edge-case", "auth"]
---

## Overview

Google allows users to change the primary email on an account. The `sub` is stable; the email is not.

## Scenario

Existing `users` row `(googleSub=X, email=a@x)`; new sign-in arrives with `sub=X, email=b@y`.

## Why It Happens

User changed Google account email, or merged accounts.

## Expected Behavior

Update `email`, `name`, `picture` on the existing row. Log info. Do not error.

## Failure Behavior

If we matched on email instead of sub, we would create a duplicate row. If we errored on mismatch we would lock the user out.

## Impacted Feature

[[feature-g-auth]]

## Impacted Code / Files

- [[apps/api/src/features/auth/repository.ts]]

## Test Coverage

Covered indirectly by [[test-g-auth-succeeded]].

## Mitigation / Handling

`upsertByGoogleSub` updates email on every call.

## Notes

Future: emit an event so the user can be notified of the change.
