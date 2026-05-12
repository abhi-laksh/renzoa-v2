---
id: "ec-apify-rate-limit"
type: "edge-case"
name: "Apify rate-limits the call"
status: "open"
summary: "HarvestAPI returns 429 / quota exceeded."
keywords: ["apify", "rate-limit"]
updated: "2026-04-26"
tags: ["edge-case", "linkedin-sync"]
---

## Overview

Provider throttling.

## Scenario

Apify start-run or polling returns rate-limit.

## Why It Happens

Plan quota or burst.

## Expected Behavior

Map to typed `TOO_MANY_REQUESTS`; surface to client; do not write cache or Resume.

## Failure Behavior

500 to client; opaque cause.

## Impacted Feature

[[feature-linkedin-sync]]

## Impacted Code / Files

- [[apps/api/src/adapters/apify.ts]]

## Test Coverage

Covered by [[apps/api/tests/linkedin-sync.e2e.test.ts]] ("rate limit (429) → TOO_MANY_REQUESTS, no cache write, no resume row").

## Mitigation / Handling

Adapter detects and types the error.

## Notes

—
