---
id: "ec-r2-write-failure"
type: "edge-case"
name: "R2 write failure"
status: "open"
summary: "R2 put throws or rejects."
keywords: ["r2", "upload"]
updated: "2026-04-26"
tags: ["edge-case", "upload"]
---

## Overview

Cloudflare R2 transient/availability failure during put.

## Scenario

`env.R2_BUCKET.put` throws.

## Why It Happens

Region issue, transient network, quota.

## Expected Behavior

Mark `uploads.status='failed'` (if row was inserted first — current order inserts after R2 in [[task-insert-upload-row]] sequencing? — see Notes), return `502` to client.

## Failure Behavior

Client thinks upload succeeded; no R2 object means later parse 404s.

## Impacted Feature

[[feature-upload-pdf]]

## Impacted Code / Files

- [[apps/api/src/features/upload/service.ts]]
- [[apps/api/src/adapters/r2.ts]]

## Test Coverage

Future — covered by mocked-failure unit test on the service.

## Mitigation / Handling

Try/catch around R2 put; do not insert the `uploads` row until R2 succeeds (refine ordering: insert row → R2 → enqueue, OR R2 → insert → enqueue; both acceptable as long as row reflects truth).

## Notes

The pragmatic order is: insert row as `queued` → R2 put → enqueue. On R2 failure, update row to `failed`. Document this in [[apps/api/src/features/upload/service.ts]].
