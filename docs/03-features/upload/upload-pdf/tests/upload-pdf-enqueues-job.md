---
id: "test-upload-pdf-enqueues-job"
type: "test"
name: "Upload PDF — enqueue contract"
status: "draft"
test_type: "integration"
summary: "Asserts the enqueued message exactly matches the PDF parser app's `PdfParseJob` Zod schema; covers the failure path that flips status to `failed_to_enqueue`."
keywords: ["queue", "producer", "contract"]
updated: "2026-04-26"
tags: ["test", "upload"]
---

## Overview

Two cases: enqueue success contract, enqueue failure handling.

## What Is Being Tested

[[apps/api/src/queue/producer.ts]] from [[apps/api/src/features/upload/service.ts]].

## Test Cases

- Success: message parses cleanly under the PDF parser app's `PdfParseJob` schema (import the exact same Zod from [[apps/pdf-parser/src/schema/queue-message.ts]] in tests).
- Failure: mock `env.QUEUE_PRODUCER.send` to throw; assert `uploads.status='failed_to_enqueue'` and 500.

## Pass Criteria

Both cases meet expectations.

## Failure Criteria

Schema mismatch or status not flipped.

## Setup / Preconditions

Authenticated user; small valid PDF; queue mock.

## How to Run

`pnpm --filter api test -- features/upload`

## Related Code

- [[apps/api/src/queue/producer.ts]]
- [[apps/api/src/features/upload/service.ts]]

## Related Task

[[task-enqueue-pdf-parse-job]]

## Notes

Covers [[ec-queue-send-failure]].
