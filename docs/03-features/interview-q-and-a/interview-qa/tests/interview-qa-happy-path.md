---
id: "test-interview-qa-happy-path"
type: "test"
name: "Interview Q&A — happy path"
status: "covered"
test_type: "integration"
summary: "Generate Q&A; assert qa_sets row + N items conforming to QaItem."
keywords: ["interview-qa", "happy-path", "vitest", "supertest"]
updated: "2026-04-29"
tags: ["test", "interview-qa"]
---

## Overview

End-to-end.

## What Is Being Tested

`interviewQa.generate` in [[apps/api/src/features/interview-qa/router.ts]].

## Test Cases

- 200 with `{ qaSetId, items }`.
- Items length === requested `count` (default 10).
- Each item satisfies `QaItem`.
- `qa_sets` row persisted.

## Pass Criteria

All four.

## Failure Criteria

Drift.

## Setup / Preconditions

Authenticated user; pre-seeded Resume + Job; AI adapter stubbed via `startHarness({ ai })`. In-memory `better-sqlite3` D1 stand-in; HTTP via `@hono/node-server` + `supertest`.

## How to Run

`pnpm --filter api test -- features/interview-qa`

## Related Code

- [[apps/api/src/features/interview-qa/router.ts]]
- [[apps/api/src/features/interview-qa/service.ts]]
- [[apps/api/src/features/interview-qa/interview-qa.test.ts]]
- [[apps/api/src/test/harness.ts]]
- [[apps/api/src/test/trpc-client.ts]]

## Related Task

[[task-persist-qa-set]]

## Notes

—
