---
id: "test-concept-topics-happy-path"
type: "test"
name: "Concept topics — happy path"
status: "covered"
test_type: "integration"
summary: "Extract topics; assert deduped array and persisted row."
keywords: ["topics", "happy-path", "vitest", "supertest"]
updated: "2026-04-29"
tags: ["test", "concept-topics"]
---

## Overview

End-to-end happy path.

## What Is Being Tested

`concepts.extract` in [[apps/api/src/features/concepts/router.ts]].

## Test Cases

- 200 with `{ topicSetId, topics }`.
- Topics deduped + ≤ cap.
- Row persisted.

## Pass Criteria

All three.

## Failure Criteria

Drift.

## Setup / Preconditions

Authenticated user; Resume + Job seeded; AI adapter stubbed via `startHarness({ ai })`. In-memory `better-sqlite3` D1 stand-in; HTTP via `@hono/node-server` + `supertest`.

## How to Run

`pnpm --filter api test -- features/concepts`

## Related Code

- [[apps/api/src/features/concepts/router.ts]]
- [[apps/api/src/features/concepts/service.ts]]
- [[apps/api/src/features/concepts/concepts.test.ts]]
- [[apps/api/src/test/harness.ts]]
- [[apps/api/src/test/trpc-client.ts]]

## Related Task

[[task-persist-topics]]

## Notes

—
