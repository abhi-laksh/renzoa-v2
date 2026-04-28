---
id: "ec-queue-send-failure"
type: "edge-case"
name: "Queue send failure"
status: "open"
summary: "`env.QUEUE_PRODUCER.send` throws or the message fails Zod validation."
keywords: ["queues", "producer"]
updated: "2026-04-26"
tags: ["edge-case", "upload"]
---

## Overview

Upload row exists, R2 object exists, but the queue dispatch fails.

## Scenario

`enqueuePdfParse` throws.

## Why It Happens

Cloudflare Queues outage, malformed payload caught by Zod, binding misconfiguration.

## Expected Behavior

Mark `uploads.status='failed_to_enqueue'` with error message; return `500`.

## Failure Behavior

Silent loss — client thinks parse will happen but it never does. This is exactly what the explicit row update prevents.

## Impacted Feature

[[feature-upload-pdf]]

## Impacted Code / Files

- [[apps/api/src/features/upload/service.ts]]
- [[apps/api/src/queue/producer.ts]]

## Test Coverage

[[test-upload-pdf-enqueues-job]] (also covers the negative case via mocked send failure).

## Mitigation / Handling

Try/catch around `enqueuePdfParse`; explicit row update on failure.

## Notes

Future: a sweeper that re-enqueues `failed_to_enqueue` rows after backoff.
