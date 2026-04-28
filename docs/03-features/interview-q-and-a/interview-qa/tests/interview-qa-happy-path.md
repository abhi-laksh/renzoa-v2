---
id: "test-interview-qa-happy-path"
type: "test"
name: "Interview Q&A — happy path"
status: "draft"
test_type: "integration"
summary: "Generate Q&A; assert qa_sets row + N items conforming to QaItem."
keywords: ["interview-qa", "happy-path"]
updated: "2026-04-26"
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

Authenticated user; pre-seeded Resume + Job; AI adapter stubbed.

## How to Run

`pnpm --filter api test -- features/interview-qa`

## Related Code

- [[apps/api/src/features/interview-qa/router.ts]]
- [[apps/api/src/features/interview-qa/service.ts]]

## Related Task

[[task-persist-qa-set]]

## Notes

—
