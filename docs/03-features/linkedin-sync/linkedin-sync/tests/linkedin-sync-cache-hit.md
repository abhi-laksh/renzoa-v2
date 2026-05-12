---
id: "test-linkedin-sync-cache-hit"
type: "test"
name: "LinkedIn sync — cache hit avoids Apify"
status: "implemented"
test_type: "integration"
summary: "Pre-populated KV; assert Apify spy never called."
keywords: ["linkedin", "cache"]
updated: "2026-04-29"
tags: ["test", "linkedin-sync"]
---

## Overview

Verifies KV cache short-circuits Apify.

## What Is Being Tested

[[apps/api/src/features/linkedin-sync/service.ts]] cache logic.

## Test Cases

- Pre-populated KV cache for the URL.
- Call returns 200 with `{ resumeId }`.
- Apify adapter spy: zero calls.
- `resumes` row updated.

## Pass Criteria

All four.

## Failure Criteria

Apify called.

## Setup / Preconditions

KV pre-seeded with raw payload.

## How to Run

`pnpm --filter api test`

Implemented in [[apps/api/tests/linkedin-sync.e2e.test.ts]] (cache-hit + re-sync update).

## Related Code

- [[apps/api/src/features/linkedin-sync/service.ts]]
- [[apps/api/src/adapters/kv.ts]]

## Related Task

[[task-cache-result-in-kv]]

## Notes

—
