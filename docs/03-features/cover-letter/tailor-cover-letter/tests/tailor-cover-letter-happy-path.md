---
id: "test-tailor-cover-letter-happy-path"
type: "test"
name: "Tailor cover letter — happy path"
status: "ready"
test_type: "e2e"
summary: "End-to-end happy path through Hono + tRPC + in-memory SQLite. Asserts persisted row, non-empty body, AI called once with delimited prompt."
keywords: ["cover-letter", "happy-path", "e2e", "supertest"]
updated: "2026-04-29"
tags: ["test", "cover-letter"]
---

## Overview

End-to-end happy path. Boots Hono via `@hono/node-server`, drives via supertest, drizzle on `better-sqlite3` `:memory:`, AI adapter stubbed.

## What Is Being Tested

`tailor.coverLetter` in [[apps/api/src/features/cover-letter/router.ts]].

## Test Cases

- 200 with `{ coverLetterId, body }`.
- `cover_letters` row persisted with FKs (`userId`, `resumeId`, `jobId`).
- `tone` and `strategy` persisted.
- AI adapter called once.
- Prompt contains nonced delimiters (`RESUME_<hex>`, `JD_<hex>`) and JD title.
- Body non-empty on returned payload AND persisted row.
- Default tone resolves to `professional` when omitted.
- Each tone (`professional`, `enthusiastic`, `concise`) persists matching `strategy`.

## Pass Criteria

All assertions in `apps/api/src/features/cover-letter/__tests__/e2e.test.ts` pass.

## Failure Criteria

Any assertion drift; row not persisted; AI called more than once; delimiters absent from prompt.

## Setup / Preconditions

`startHarness()` from [[apps/api/src/test/harness.ts]] seeds `users`, `resumes`, `jobs` rows; mints session JWT via `signSession`; AI adapter overridden via `harness.setAi(...)`.

## How to Run

`pnpm --filter api test -- features/cover-letter`

## Related Code

- [[apps/api/src/features/cover-letter/router.ts]]
- [[apps/api/src/features/cover-letter/service.ts]]
- [[apps/api/src/test/harness.ts]]

## Related Task

[[task-persist-cover-letter]]

## Notes

—
