---
id: "test-resume-parse-handles-empty-pdf"
type: "test"
name: "Resume parse — empty / scanned PDF"
status: "draft"
test_type: "integration"
summary: "pdf-parse returns empty text; pipeline marks failed and acks (DLQ)."
keywords: ["pdf-parser-app", "negative", "empty-pdf"]
updated: "2026-04-26"
tags: ["test", "resume-parse"]
---

## Overview

Negative-path test for [[ec-empty-pdf]] / [[ec-scanned-image-pdf]].

## What Is Being Tested

`PdfParsingStrategy` + pipeline error mapping.

## Test Cases

- `extractText` mocked to return `''` → pipeline raises `PermanentError('EMPTY_PDF')`.
- `uploads.status='failed'` with error message.
- Message acked (no retry).
- `resumes` row NOT created.

## Pass Criteria

All four.

## Failure Criteria

Retry triggered or resume row created.

## Setup / Preconditions

Pre-existing `uploads` row; PDF adapter mocked.

## How to Run

`pnpm --filter pdf-parser test -- pipeline`

## Related Code

- [[apps/pdf-parser/src/strategies/parsing/pdf.ts]]
- [[apps/pdf-parser/src/pipeline/run.ts]]

## Related Task

[[task-extract-text-pdf-parse]]

## Notes

—
