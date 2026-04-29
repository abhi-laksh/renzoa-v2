---
id: "ec-private-profile"
type: "edge-case"
name: "Private LinkedIn profile"
status: "open"
summary: "Profile is private; Apify returns auth-walled stub."
keywords: ["linkedin", "private"]
updated: "2026-04-26"
tags: ["edge-case", "linkedin-sync"]
---

## Overview

User submits a private profile URL.

## Scenario

Apify result indicates restricted/private.

## Why It Happens

User's LinkedIn privacy settings.

## Expected Behavior

`UNPROCESSABLE_ENTITY` code `PRIVATE_PROFILE` with a clear message ("set profile to public to import").

## Failure Behavior

Persist a stub Resume; user is confused.

## Impacted Feature

[[feature-linkedin-sync]]

## Impacted Code / Files

- [[apps/api/src/adapters/apify.ts]]

## Test Coverage

Covered by [[apps/api/tests/linkedin-sync.e2e.test.ts]] ("private profile → UNPROCESSABLE_CONTENT(422), no resume row").

## Mitigation / Handling

Detect via Apify response shape.

## Notes

—
