---
id: "test-linkedin-sync-happy-path"
type: "test"
name: "LinkedIn sync — happy path (cache miss)"
status: "implemented"
test_type: "integration"
summary: "Valid URL, cache miss → Apify mock → normalise → resumes row + canonical Resume returned."
keywords: ["linkedin", "happy-path"]
updated: "2026-04-29"
tags: ["test", "linkedin-sync"]
---

## Overview

End-to-end with a stubbed Apify adapter.

## What Is Being Tested

`linkedin.sync` in [[apps/api/src/features/linkedin-sync/router.ts]].

## Test Cases

- 200 with `{ resumeId }`.
- `resumes` row with `source='linkedin'`.
- KV cache populated.
- Output validates under `ResumeJson`.

## Pass Criteria

All four.

## Failure Criteria

Drift.

## Setup / Preconditions

Authenticated user; Apify adapter stubbed; KV mock.

## How to Run

`pnpm --filter api test`

Implemented in [[apps/api/tests/linkedin-sync.e2e.test.ts]] (vitest + supertest + @hono/node-server, in-memory better-sqlite3 D1, fake KV, mocked Apify fetch).

## Related Code

- [[apps/api/src/features/linkedin-sync/router.ts]]
- [[apps/pdf-parser/src/strategies/parsing/linkedin.ts]]

## Related Task

[[task-normalise-to-resume-schema]], [[task-persist-resume-json-linkedin]]

## Notes

—
