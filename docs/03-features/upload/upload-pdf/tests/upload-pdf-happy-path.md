---
id: "test-upload-pdf-happy-path"
type: "test"
name: "Upload PDF — happy path"
status: "draft"
test_type: "integration"
summary: "POST a small valid PDF; assert R2 object, uploads row, and exactly one PdfParseJob enqueued."
keywords: ["upload", "happy-path"]
updated: "2026-04-26"
tags: ["test", "upload"]
---

## Overview

End-to-end happy path of the upload route.

## What Is Being Tested

`POST /upload/resume` in [[apps/api/src/features/upload/router.ts]].

## Test Cases

- 200 with `{ uploadId }`.
- R2 object exists at `uploads/<userId>/<uploadId>.pdf`.
- `uploads` row with `status='queued'`.
- Queue mock received exactly one message validating against `PdfParseJob`.

## Pass Criteria

All four assertions pass.

## Failure Criteria

Any assertion fails.

## Setup / Preconditions

- Authenticated test user.
- D1 migrated.
- R2 + Queue mocked by [[tool-cloudflare-vitest-pool-workers]].

## How to Run

`pnpm --filter api test -- features/upload`

## Related Code

- [[apps/api/src/features/upload/router.ts]]
- [[apps/api/src/features/upload/service.ts]]
- [[apps/api/src/queue/producer.ts]]

## Related Task

[[task-write-to-r2]], [[task-insert-upload-row]], [[task-enqueue-pdf-parse-job]]

## Notes

Use a tiny embedded PDF fixture (a few KB).
