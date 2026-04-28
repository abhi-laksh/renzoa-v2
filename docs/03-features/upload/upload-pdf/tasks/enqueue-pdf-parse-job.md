---
id: "task-enqueue-pdf-parse-job"
type: "task"
name: "Enqueue PdfParseJob via typed producer"
status: "planned"
priority: "p0"
summary: "Use [[apps/api/src/queue/producer.ts]] to send a Zod-validated `PdfParseJob` onto the `pdf-parse` queue. On failure mark the upload `failed_to_enqueue` and 500."
assigned_to: ""
est: "0.5d"
breaking_change: false
decision: "Producer Zod-validates messages against the same schema the PDF parser app parses with."
keywords: ["queues", "producer", "zod"]
updated: "2026-04-26"
tags: ["task", "upload"]
---

## Overview

Wire the producer into the upload service.

## Why

This is the producer half of the parse pipeline; without it [[feature-resume-parse]] receives nothing.

## Parent Feature

[[feature-upload-pdf]]

## Implementation Plan

1. Define `PdfParseJob` Zod in [[apps/api/src/queue/schema.ts]] mirroring [[apps/pdf-parser/src/schema/queue-message.ts]].
2. Implement `enqueuePdfParse(env, job)` in [[apps/api/src/queue/producer.ts]] — `PdfParseJob.parse(job)` then `env.QUEUE_PRODUCER.send(job)`.
3. In service: try-catch the call; on failure run `markFailedToEnqueue(uploadId, error.message)` and re-throw a 500-mapped error.

## Subtasks

None.

## Files to Change

- [[apps/api/src/queue/schema.ts]]
- [[apps/api/src/queue/producer.ts]]
- [[apps/api/src/features/upload/service.ts]]

## Code References

- [[apps/api/src/queue/producer.ts]]

## Related Tests

- [[test-upload-pdf-enqueues-job]]

## Blockers

[[task-insert-upload-row]]

## Done Criteria

- Successful upload enqueues exactly one `PdfParseJob`.
- Enqueue failure leaves `uploads.status='failed_to_enqueue'`.

## Notes

Covers [[ec-queue-send-failure]].
