---
id: "test-resume-parse-happy-path"
type: "test"
name: "Resume parse — happy path"
status: "draft"
test_type: "integration"
summary: "Send a synthetic PdfParseJob to the PDF parser app; assert resumes row + uploads.status='parsed'. Mocks pdf-parse and AI SDK."
keywords: ["pdf-parser-app", "pipeline", "happy-path"]
updated: "2026-04-26"
tags: ["test", "resume-parse"]
---

## Overview

End-to-end pipeline run.

## What Is Being Tested

[[apps/pdf-parser/src/index.ts]] → [[apps/pdf-parser/src/pipeline/run.ts]].

## Test Cases

- `uploads.status` transitions `queued` → `processing` → `parsed`.
- `resumes` row exists, JSON conforms to `ResumeJson`.
- Message acked exactly once.

## Pass Criteria

All three.

## Failure Criteria

Any drift.

## Setup / Preconditions

- D1 migrated.
- R2 stub returns a fixture PDF byte array.
- AI adapter stubbed to return a valid `ResumeJson`.
- Pre-existing `uploads` row in `queued`.

## How to Run

`pnpm --filter pdf-parser test -- pipeline`

## Related Code

- [[apps/pdf-parser/src/pipeline/run.ts]]
- [[apps/pdf-parser/src/db/repositories/resume.ts]]

## Related Task

[[task-persist-resume-json]], [[task-emit-status-update]]

## Notes

Run under [[tool-cloudflare-vitest-pool-workers]].
