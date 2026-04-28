---
id: "test-jobs-crud-happy-path"
type: "test"
name: "Jobs CRUD — happy path"
status: "draft"
test_type: "integration"
summary: "Create, list, get, delete a job; assert ownership scoping and oversize rejection."
keywords: ["jobs", "crud"]
updated: "2026-04-26"
tags: ["test", "jobs"]
---

## Overview

Cover the full CRUD of `jobs`.

## What Is Being Tested

`jobs.*` in [[apps/api/src/features/jobs/router.ts]].

## Test Cases

- `create` returns `{ jobId }` and persists row.
- `list` returns the created job and excludes other-user jobs.
- `get` returns the row with attached artifact arrays (initially empty).
- `delete` removes the row.
- Oversize `jdText` → 400 (covers [[ec-oversize-jd]]).

## Pass Criteria

All five.

## Failure Criteria

Drift or cross-user leakage.

## Setup / Preconditions

Two authenticated users; `MAX_JD_BYTES=1024` in test env.

## How to Run

`pnpm --filter api test -- features/jobs`

## Related Code

- [[apps/api/src/features/jobs/router.ts]]
- [[apps/api/src/features/jobs/repository.ts]]

## Related Task

[[task-create-job]], [[task-list-jobs]], [[task-attach-tailored-artifacts]]

## Notes

—
