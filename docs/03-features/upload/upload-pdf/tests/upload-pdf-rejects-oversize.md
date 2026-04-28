---
id: "test-upload-pdf-rejects-oversize"
type: "test"
name: "Upload PDF — rejects oversize"
status: "draft"
test_type: "integration"
summary: "Upload a blob larger than `MAX_UPLOAD_BYTES`; assert 400 OVERSIZE and no side effects."
keywords: ["upload", "oversize", "negative"]
updated: "2026-04-26"
tags: ["test", "upload"]
---

## Overview

Negative test for [[ec-oversize-file]].

## What Is Being Tested

Size guard in [[apps/api/src/features/upload/router.ts]].

## Test Cases

- Request with `MAX_UPLOAD_BYTES + 1` blob → 400 with code `OVERSIZE`.
- No R2 put attempted.
- No `uploads` row created.
- No queue message.

## Pass Criteria

400 + zero side effects.

## Failure Criteria

R2 put or DB write happened.

## Setup / Preconditions

- Set `MAX_UPLOAD_BYTES=1024` in test env.

## How to Run

`pnpm --filter api test -- features/upload`

## Related Code

- [[apps/api/src/features/upload/router.ts]]

## Related Task

[[task-validate-multipart-and-mime]]

## Notes

—
