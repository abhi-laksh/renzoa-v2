---
id: "test-jobs-crud-happy-path"
type: "test"
name: "Jobs CRUD — happy path"
status: "ready"
test_type: "integration"
summary: "Create, list, get, delete a job; assert ownership scoping, oversize rejection, URL-scheme rejection, cursor pagination, attachArtifact NOT_IMPLEMENTED."
keywords: ["jobs", "crud", "vitest", "cf-vitest-pool-workers"]
updated: "2026-04-29"
tags: ["test", "jobs"]
---

## Overview

Cover the full CRUD of `jobs`.

## What Is Being Tested

`jobs.*` in [[apps/api/src/features/jobs/router.ts]].

## Test Cases

- `create` returns `{ jobId }` and persists row.
- `list` returns the created job and excludes other-user jobs; summary excludes `jdText` and `userId`.
- `get` returns the row with empty artifact arrays.
- `delete` removes the row; subsequent `get` → `NOT_FOUND`.
- Oversize `jdText` (ASCII bytes > cap) → `BAD_REQUEST` (covers [[ec-oversize-jd]]).
- Emoji-heavy `jdText` (UTF-16 length ≤ cap, UTF-8 bytes > cap) → `BAD_REQUEST`.
- `url` with `javascript:` scheme rejected at input parse.
- Cross-user `get`/`delete` on another owner's `jobId` → `NOT_FOUND` (no leakage).
- `attachArtifact` → `NOT_IMPLEMENTED` until tailored entity tables ship.
- Cursor pagination over 5 rows with `limit=2` returns all ids exactly once.
- Unauthenticated caller → `UNAUTHORIZED` (and HTTP `GET /trpc/jobs.list` → 401).

## Pass Criteria

All five.

## Failure Criteria

Drift or cross-user leakage.

## Setup / Preconditions

- Runs under [[tool-cloudflare-vitest-pool-workers]] with isolated in-memory D1; migrations applied via `applyD1Migrations` from `cloudflare:test` per run, rows truncated `beforeEach`.
- Test env bindings: `MAX_JD_BYTES=1024`, `JWT_SECRET=test-secret-please-rotate`, `ENV=test`.
- Helpers: `seedUser` upserts via [[apps/api/src/features/auth/repository.ts]]; `caller` builds an `appRouter.createCaller` over a real D1 context.

## How to Run

`pnpm --filter api test:run -- features/jobs`

## Related Code

- [[apps/api/src/features/jobs/router.ts]]
- [[apps/api/src/features/jobs/repository.ts]]
- [[apps/api/src/features/jobs/service.ts]]
- [[apps/api/src/features/jobs/schema.ts]]
- [[apps/api/test/features/jobs.test.ts]]
- [[apps/api/test/setup.ts]]
- [[apps/api/test/helpers.ts]]
- [[apps/api/vitest.config.ts]]

## Related Task

[[task-create-job]], [[task-list-jobs]], [[task-attach-tailored-artifacts]]

## Notes

—
