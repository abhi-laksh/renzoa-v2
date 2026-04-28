---
id: "ec-expired-g-auth-token"
type: "edge-case"
name: "Expired Google ID token"
status: "open"
summary: "Token signature is valid but `exp < now`."
keywords: ["google", "jwt", "expired"]
updated: "2026-04-26"
tags: ["edge-case", "auth"]
---

## Overview

Google ID tokens are short-lived (~1h). A client may submit one that has expired between issuance and POST.

## Scenario

`exp` claim is in the past at server time.

## Why It Happens

Slow user interaction between Google Sign-In and form submit; clock skew.

## Expected Behavior

`UNAUTHORIZED` with code `EXPIRED_GOOGLE_TOKEN`. Client prompts re-sign-in.

## Failure Behavior

Accepting an expired token undermines the freshness guarantee Google provides.

## Impacted Feature

[[feature-g-auth]]

## Impacted Code / Files

- [[apps/api/src/features/auth/service.ts]]

## Test Coverage

[[test-g-auth-invalid-token]]

## Mitigation / Handling

Allow ±60s clock skew, then reject.

## Notes

Surface a distinct error code from `INVALID_GOOGLE_TOKEN` so [[web]] can word the message correctly.
