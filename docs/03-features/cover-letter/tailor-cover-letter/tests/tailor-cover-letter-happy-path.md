---
id: "test-tailor-cover-letter-happy-path"
type: "test"
name: "Tailor cover letter — happy path"
status: "draft"
test_type: "integration"
summary: "Generate a cover letter for a stored resume + job; assert persisted row + non-empty body."
keywords: ["cover-letter", "happy-path"]
updated: "2026-04-26"
tags: ["test", "cover-letter"]
---

## Overview

End-to-end happy path.

## What Is Being Tested

`tailor.coverLetter` in [[apps/api/src/features/cover-letter/router.ts]].

## Test Cases

- 200 with `{ coverLetterId, body }`.
- `cover_letters` row persisted with FKs.
- AI adapter called once with strategy prompt.

## Pass Criteria

All three.

## Failure Criteria

Drift.

## Setup / Preconditions

Authenticated user; pre-seeded Resume + Job; AI adapter stubbed.

## How to Run

`pnpm --filter api test -- features/cover-letter`

## Related Code

- [[apps/api/src/features/cover-letter/router.ts]]
- [[apps/api/src/features/cover-letter/service.ts]]

## Related Task

[[task-persist-cover-letter]]

## Notes

—
